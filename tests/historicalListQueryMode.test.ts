import { afterEach, describe, expect, it, spyOn, mock } from 'bun:test'
import { buildHistoricalSearchQuery, listQueryMode } from '../src/lib/historicalRefundSearch'
import { refundAdminApi } from '../src/services/refundAdminApi'

describe('listQueryMode (Cierre Mensual)', () => {
  it('Estado en fecha con fechas válidas usa solo el servicio histórico', () => {
    expect(listQueryMode(true, true, true)).toBe('historical')
    expect(listQueryMode(true, false, true)).toBe('historical')
  })
  it('Estado en fecha con fechas inválidas no consulta ningún servicio', () => {
    expect(listQueryMode(true, true, false)).toBe('none')
    expect(listQueryMode(true, false, false)).toBe('none')
  })
  it('Estado en fecha apagado conserva el flujo normal', () => {
    expect(listQueryMode(false, true, false)).toBe('search')
    expect(listQueryMode(false, false, false)).toBe('list')
  })
})

describe('searchHistorical', () => {
  afterEach(() => mock.restore())

  it('página 2 hace una sola llamada histórica con page=2', async () => {
    const fetchMock = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }))
    await refundAdminApi.searchHistorical({ from: '2026-11-01', to: '2026-11-30', status: 'SUBMITTED', page: 2, limit: 20 } as any).catch(() => {})
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const url = String(fetchMock.mock.calls[0][0])
    expect(url).toContain('/refund-requests/admin/search-historical?')
    expect(url).not.toContain('search-by-updated-at')
    expect(url).toContain('page=2')
    expect(url).toContain('limit=20')
    expect(url).toContain('status=SUBMITTED')
  })

  it('un error HTTP termina en error sin llamar al servicio antiguo', async () => {
    const fetchMock = spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 500 }))
    const old = spyOn(refundAdminApi, 'searchByUpdatedAt')
    await expect(refundAdminApi.searchHistorical({ from: '2026-11-01', to: '2026-11-30', page: 1, limit: 20 } as any)).rejects.toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain('search-historical')
    expect(old).not.toHaveBeenCalled()
  })

  it('la consulta exacta de noviembre se arma en el servidor', () => {
    const q = buildHistoricalSearchQuery({ from: '2026-11-01', to: '2026-11-30', status: 'submitted', page: 1, limit: 20 } as any)
    expect([q.get('from'), q.get('to'), q.get('status'), q.get('page'), q.get('limit')])
      .toEqual(['2026-11-01', '2026-11-30', 'SUBMITTED', '1', '20'])
  })
})
