import { afterEach, describe, expect, mock, test } from 'bun:test'
import * as XLSX from 'xlsx'
import {
  adaptHistoricalExportResponse,
  buildHistoricalExportQuery,
  ciaDisabledReason,
  HistoricalExportError,
  HISTORICAL_EXPORT_VERSION,
} from '../src/lib/historicalRefundExport'
import { HISTORICAL_SEARCH_VERSION } from '../src/lib/historicalRefundSearch'
import { refundAdminApi } from '../src/services/refundAdminApi'
import { prepareExcelData } from '../src/pages/CierreMensual/components/ExportToExcelDialog'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

const filters = { from: '2026-11-01', to: '2026-11-30', status: 'submitted', insuranceToEvaluate: 'desgravamen', q: 'perez', page: 2, limit: 20 }

const item = (i: number) => ({
  _id: `id-${i}`, publicId: `P${i}`, rut: '11111111-1', fullName: `Cliente ${i}`,
  status: 'PAID', currentStatus: 'PAID', statusAtDate: 'SUBMITTED',
  createdAt: '2026-10-01T12:00:00.000Z',
  calculationSnapshot: { insuranceToEvaluate: 'DESGRAVAMEN' },
  statusHistory: [
    { at: '2026-11-20T12:00:00.000Z', from: 'DOCS_RECEIVED', to: 'SUBMITTED' },
    { at: '2026-10-05T12:00:00.000Z', from: 'SIMULATED', to: 'DOCS_RECEIVED' },
  ],
})

const payload = (n: number, extra: Record<string, unknown> = {}) => ({
  items: Array.from({ length: n }, (_, i) => item(i)), total: n, complete: true,
  export: { version: HISTORICAL_EXPORT_VERSION, generatedAt: '2026-12-04T12:00:00.000Z' },
  historical: { version: HISTORICAL_SEARCH_VERSION, unknownStatusCount: 0 },
  ...extra,
})

describe('exportación histórica completa', () => {
  test('conserva los filtros y nunca envía page ni limit', () => {
    const q = buildHistoricalExportQuery(filters as any)
    expect(q.has('page')).toBe(false)
    expect(q.has('limit')).toBe(false)
    expect(q.get('status')).toBe('SUBMITTED')
    expect(q.get('insuranceToEvaluate')).toBe('DESGRAVAMEN')
    expect(q.get('q')).toBe('perez')
    expect(q.get('from')).toBe('2026-11-01')
  })

  test('página 2 no cambia el universo exportado', () => {
    const a = buildHistoricalExportQuery({ ...filters, page: 1 } as any).toString()
    const b = buildHistoricalExportQuery({ ...filters, page: 2 } as any).toString()
    expect(a).toBe(b)
  })

  test('entrega las 45 filas al generador y adapta estados en mayúsculas', async () => {
    let url = ''
    globalThis.fetch = mock(async (input: any) => { url = String(input); return new Response(JSON.stringify(payload(45)), { status: 200 }) }) as any
    const result = await refundAdminApi.exportHistorical(filters as any)
    expect(url).toContain('/refund-requests/admin/export-historical?')
    expect(url).not.toContain('page=')
    expect(result.items).toHaveLength(45)
    const first = result.items[0]
    expect(first.id).toBe('id-0')
    expect(first.statusAtDate).toBe('submitted')
    expect(first.currentStatus).toBe('paid')
    expect(first.statusHistory.map((e) => e.to)).toEqual(['docs_received', 'submitted'])

    const rows = prepareExcelData(result.items, {}, {}, {}, { historical: true })
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Datos')
    const read = XLSX.read(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), { type: 'buffer' })
    const back = XLSX.utils.sheet_to_json<Record<string, any>>(read.Sheets.Datos)
    expect(back).toHaveLength(45)
    expect(Object.keys(back[0])).toContain('Estado actual')
    expect(back[0]['Estado']).not.toBe(back[0]['Estado actual'])
  })

  test('respuesta incompleta o con versión distinta nunca se consume', () => {
    expect(() => adaptHistoricalExportResponse(payload(3, { complete: false }))).toThrow(HistoricalExportError)
    expect(() => adaptHistoricalExportResponse(payload(3, { total: 4 }))).toThrow(HistoricalExportError)
    expect(() => adaptHistoricalExportResponse(payload(3, { export: { version: 'x' } }))).toThrow(HistoricalExportError)
  })

  for (const [status, code] of [[413, 'TOO_LARGE'], [429, 'BUSY'], [504, 'TIMEOUT'], [404, 'NOT_AVAILABLE'], [400, 'INVALID_QUERY']] as const) {
    test(`HTTP ${status} se informa como ${code}`, async () => {
      globalThis.fetch = mock(async () => new Response('{}', { status })) as any
      await expect(refundAdminApi.exportHistorical(filters as any)).rejects.toMatchObject({ code })
    })
  }

  test('cancelación no entrega datos', async () => {
    const controller = new AbortController()
    globalThis.fetch = mock((_: any, init: any) => new Promise((_r, reject) => {
      if (init.signal.aborted) return reject(new DOMException('aborted', 'AbortError'))
      init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
    })) as any
    const pending = refundAdminApi.exportHistorical(filters as any, controller.signal)
    controller.abort()
    await expect(pending).rejects.toBeDefined()
  })

  test('el seguro filtrado deshabilita el CIA incompatible', () => {
    expect(ciaDisabledReason('DESGRAVAMEN', 'cesantia')).toBeDefined()
    expect(ciaDisabledReason('DESGRAVAMEN', 'desgravamen')).toBeUndefined()
    expect(ciaDisabledReason(undefined, 'cesantia')).toBeUndefined()
  })
})
