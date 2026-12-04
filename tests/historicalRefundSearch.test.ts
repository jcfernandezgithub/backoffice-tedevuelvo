import { afterEach, describe, expect, mock, test } from 'bun:test'
import {
  adaptHistoricalSearchResponse,
  buildHistoricalSearchQuery,
  HISTORICAL_SEARCH_TIMEOUT,
  HISTORICAL_SEARCH_UNSUPPORTED,
  HISTORICAL_SEARCH_VERSION,
  historicalSearchErrorMessage,
} from '../src/lib/historicalRefundSearch'
import { refundAdminApi } from '../src/services/refundAdminApi'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

function payload(overrides: Record<string, unknown> = {}) {
  return {
    items: [{
      _id: 'abc123',
      publicId: 'TDV-1',
      status: 'PAID',
      currentStatus: 'PAID',
      statusAtDate: 'SUBMITTED',
      statusAtDateAt: '2026-11-20T15:00:00.000Z',
      statusAtDateResolution: 'HISTORY',
      statusChangedSinceDate: true,
    }],
    pagination: { page: 1, limit: 20, total: 42, totalPages: 3, hasNext: true, hasPrev: false },
    historical: {
      version: HISTORICAL_SEARCH_VERSION,
      mode: 'PERIOD_MOVEMENTS',
      timezone: 'America/Santiago',
      from: '2026-11-01',
      to: '2026-11-30',
      cutoffExclusive: '2026-12-01T03:00:00.000Z',
      unknownStatusCount: 0,
      otherFields: 'CURRENT',
    },
    ...overrides,
  }
}

describe('contrato de búsqueda histórica', () => {
  test('noviembre e Ingresado generan una página explícita sin convertir las fechas', () => {
    const query = buildHistoricalSearchQuery({
      from: '2026-11-01', to: '2026-11-30', status: 'submitted', page: 1, limit: 20,
    })
    expect(query.get('from')).toBe('2026-11-01')
    expect(query.get('to')).toBe('2026-11-30')
    expect(query.get('status')).toBe('SUBMITTED')
    expect(query.get('page')).toBe('1')
    expect(query.get('limit')).toBe('20')
    expect(query.get('sort')).toBe('recent')
    expect(query.toString()).not.toContain('01%2F11%2F2026')
  })

  test('envía todos los filtros soportados y omite marcadores internos e inactivos', () => {
    const filters = {
      from: '2026-11-01', to: '2026-11-30', q: ' Ana ', status: 'submitted, paid',
      origin: 'web', isPartner: 1 as const, partnerId: 'partner-1', institutionId: 'scotiabank',
      signatureStatus: null, insuranceToEvaluate: 'ambos', hasBankInfo: 0 as const,
      minimumEstimatedAmountCLP: 100000, nroPoliza: ' P-1 ', nroCredito: ' C-2 ',
      sort: 'old' as const, page: 2, limit: 20,
      _statusList: ['submitted', 'paid'], historical: true, preset: 'month', all: 'all',
    }
    const query = buildHistoricalSearchQuery(filters)
    expect(query.get('status')).toBe('SUBMITTED,PAID')
    expect(query.getAll('status')).toHaveLength(1)
    expect(query.get('q')).toBe('Ana')
    expect(query.get('origin')).toBe('web')
    expect(query.get('isPartner')).toBe('1')
    expect(query.get('partnerId')).toBe('partner-1')
    expect(query.get('institutionId')).toBe('scotiabank')
    expect(query.get('signatureStatus')).toBe('null')
    expect(query.get('insuranceToEvaluate')).toBe('AMBOS')
    expect(query.get('hasBankInfo')).toBe('0')
    expect(query.get('minimumEstimatedAmountCLP')).toBe('100000')
    expect(query.get('nroPoliza')).toBe('P-1')
    expect(query.get('nroCredito')).toBe('C-2')
    expect(query.get('sort')).toBe('old')
    for (const forbidden of ['_statusList', 'historical', 'preset', 'all', 'since']) {
      expect(query.has(forbidden)).toBe(false)
    }
  })

  test('conserva el estado actual, usa statusAtDate y respeta total y páginas del servidor', () => {
    const result = adaptHistoricalSearchResponse(payload())
    expect(result.items).toHaveLength(1)
    expect(result.items[0].id).toBe('abc123')
    expect(result.items[0].status).toBe('paid')
    expect(result.items[0].currentStatus).toBe('paid')
    expect(result.items[0].statusAtDate).toBe('submitted')
    expect(result.items[0].statusChangedSinceDate).toBe(true)
    expect(result.total).toBe(42)
    expect(result.totalPages).toBe(3)
    expect(result.hasNext).toBe(true)
    expect(result.hasPrev).toBe(false)
  })

  test('no excluye cancelados ni reemplaza un estado histórico desconocido por el actual', () => {
    const result = adaptHistoricalSearchResponse(payload({
      items: [{
        _id: 'cancelled', status: 'CANCELED', currentStatus: 'CANCELED',
        statusAtDate: null, statusAtDateResolution: 'UNKNOWN', statusChangedSinceDate: null,
      }],
      pagination: { page: 2, limit: 20, total: 21, totalPages: 2, hasNext: false, hasPrev: true },
      historical: { ...payload().historical, unknownStatusCount: 1 },
    }))
    expect(result.items).toHaveLength(1)
    expect(result.items[0].status).toBe('canceled')
    expect(result.items[0].statusAtDate).toBeNull()
    expect(result.historical.unknownStatusCount).toBe(1)
    expect(result.page).toBe(2)
  })

  test('rechaza una versión de backend no verificada', () => {
    expect(() => adaptHistoricalSearchResponse(payload({
      historical: { ...payload().historical, version: 'otra-version' },
    }))).toThrow(HISTORICAL_SEARCH_UNSUPPORTED)
  })
})

describe('cliente HTTP histórico', () => {
  test('realiza una sola llamada al endpoint histórico para obtener la página visible', async () => {
    const fetchMock = mock(async () => new Response(JSON.stringify(payload()), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }))
    globalThis.fetch = fetchMock as typeof fetch

    const result = await refundAdminApi.searchHistorical({
      from: '2026-11-01', to: '2026-11-30', status: 'submitted', page: 1, limit: 20,
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const url = String(fetchMock.mock.calls[0][0])
    expect(url).toContain('/refund-requests/admin/search-historical?')
    expect(url).not.toContain('search-by-updated-at')
    expect(result.total).toBe(42)
  })

  test.each([
    [400, 'INVALID_HISTORICAL_QUERY'],
    [401, 'UNAUTHORIZED'],
    [403, 'HISTORICAL_SEARCH_FORBIDDEN'],
    [504, HISTORICAL_SEARCH_TIMEOUT],
  ])('HTTP %i termina con un error explícito', async (status, code) => {
    globalThis.fetch = mock(async () => new Response(JSON.stringify({ message: 'fallo' }), { status })) as typeof fetch
    await expect(refundAdminApi.searchHistorical({ from: '2026-11-01', to: '2026-11-30' })).rejects.toThrow(code)
  })

  test('una interrupción de red conserva el error y no reintenta automáticamente', async () => {
    const fetchMock = mock(async () => { throw new Error('network down') })
    globalThis.fetch = fetchMock as typeof fetch
    await expect(refundAdminApi.searchHistorical({ from: '2026-11-01', to: '2026-11-30' })).rejects.toThrow('network down')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test('propaga la cancelación de React Query sin convertirla en un listado vacío', async () => {
    globalThis.fetch = mock(async (_input, init) => new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal
      const abort = () => reject(new DOMException('Aborted', 'AbortError'))
      if (signal?.aborted) abort()
      else signal?.addEventListener('abort', abort, { once: true })
    })) as typeof fetch
    const controller = new AbortController()
    const pending = refundAdminApi.searchHistorical(
      { from: '2026-11-01', to: '2026-11-30' },
      controller.signal,
    )
    controller.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })

  test('los mensajes diferencian timeout, permisos, validación y servicio no desplegado', () => {
    expect(historicalSearchErrorMessage(new Error(HISTORICAL_SEARCH_TIMEOUT))).toContain('Acota las fechas')
    expect(historicalSearchErrorMessage(new Error('HISTORICAL_SEARCH_FORBIDDEN'))).toContain('No tienes acceso')
    expect(historicalSearchErrorMessage(new Error('INVALID_HISTORICAL_QUERY'))).toContain('Revisa las fechas')
    expect(historicalSearchErrorMessage(new Error(HISTORICAL_SEARCH_UNSUPPORTED))).toContain('aún no está disponible')
  })
})
