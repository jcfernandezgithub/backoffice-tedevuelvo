import { describe, it, expect, afterEach } from 'bun:test'
import { EXPORT_METADATA_HEADERS, exportMetadataCells, hasExportMetadata } from '@/lib/refundExportMetadata'
import { prepareExcelData } from '@/pages/Refunds/components/ExportToExcelDialog'
import { prepareExcelData as prepareCierre } from '@/pages/CierreMensual/components/ExportToExcelDialog'
import { refundAdminApi } from '@/services/refundAdminApi'

const base = { id: '1', publicId: 'P1', status: 'docs_pending', createdAt: '2026-12-01T10:00:00Z', statusHistory: [] } as any

describe('columnas de cruce con el CRM', () => {
  it('quedan al final, en el orden pedido, sin cambiar las columnas existentes', () => {
    const before = Object.keys(prepareExcelData([base], {}, {}, {})[0])
    for (const prepare of [prepareExcelData, prepareCierre]) {
      const after = Object.keys(prepare([base], {}, {}, {}, { crmColumns: true })[0])
      expect(after).toEqual([...before, ...EXPORT_METADATA_HEADERS])
    }
  })

  it('usa hora de Chile, nombres legibles y el comentario completo sin recortes', () => {
    const comment = '  Señora envió cédula\nPendiente confirmación  '
    const cells = exportMetadataCells({
      ...base,
      lastStatusMovementAt: '2026-12-17T15:30:05.000Z',
      lastUploadedDocumentKinds: ['id-front', 'signed-mandate', 'tipo-nuevo'],
      lastStatusComment: comment,
    })
    expect(cells['Fecha del último movimiento de estado']).toMatch(/^17-12-2026,? 12:30:05$/)
    expect(cells['Tipo del último documento subido']).toBe('Cédula frontal, Mandato, tipo-nuevo')
    expect(cells['Último comentario del historial de estados']).toBe(comment)
  })

  it('deja celdas vacías cuando no hay información y distingue un campo ausente', () => {
    const empty = { ...base, lastStatusMovementAt: null, lastUploadedDocumentKinds: [], lastStatusComment: null }
    expect(Object.values(exportMetadataCells(empty))).toEqual(['', '', ''])
    expect(hasExportMetadata(empty)).toBe(true)
    expect(hasExportMetadata(base)).toBe(false)
  })
})

describe('solicitud de los datos al servidor', () => {
  const realFetch = globalThis.fetch
  afterEach(() => { globalThis.fetch = realFetch })
  const stub = () => {
    const urls: string[] = []
    globalThis.fetch = (async (url: string) => {
      urls.push(url)
      return { ok: true, status: 200, json: async () => ({ data: [], items: [], meta: {}, pagination: { page: 1, limit: 100, total: 0 } }) }
    }) as any
    return urls
  }

  it('solo la exportación envía includeExportMetadata=true, en ambos listados', async () => {
    const urls = stub()
    await refundAdminApi.list({ page: 2, pageSize: 100, includeExportMetadata: true })
    await refundAdminApi.searchByUpdatedAt({ page: 2, limit: 100, status: 'docs_received', includeExportMetadata: true })
    await refundAdminApi.list({ page: 1, pageSize: 20 })
    await refundAdminApi.searchByUpdatedAt({ page: 1, limit: 20 })
    await refundAdminApi.search({ page: 1, limit: 20, includeExportMetadata: true })
    expect(urls[0]).toContain('/listV2?')
    expect(urls[0]).toContain('includeExportMetadata=true')
    expect(urls[1]).toContain('/search-by-updated-at?')
    expect(urls[1]).toContain('includeExportMetadata=true')
    expect(urls.slice(2).some(u => u.includes('includeExportMetadata'))).toBe(false)
  })
})
