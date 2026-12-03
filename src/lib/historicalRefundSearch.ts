import type { HistoricalSearchResponse, RefundRequest, RefundStatus } from '@/types/refund'
import type { HistoricalSearchParams } from '@/services/refundAdminApi'

export const HISTORICAL_SEARCH_VERSION = 'refund-status-history-v1'
export const HISTORICAL_SEARCH_TIMEOUT = 'HISTORICAL_SEARCH_TIMEOUT'
export const HISTORICAL_SEARCH_UNSUPPORTED = 'HISTORICAL_SEARCH_UNSUPPORTED'

function appendText(query: URLSearchParams, key: string, value: string | undefined) {
  const normalized = value?.trim()
  if (normalized) query.append(key, normalized)
}

export function buildHistoricalSearchQuery(filters: HistoricalSearchParams): URLSearchParams {
  const query = new URLSearchParams()
  appendText(query, 'from', filters.from)
  appendText(query, 'to', filters.to)
  appendText(query, 'q', filters.q)

  const statuses = filters.status
    ?.split(',')
    .map((status) => status.trim().toUpperCase())
    .filter(Boolean)
    .join(',')
  appendText(query, 'status', statuses)

  appendText(query, 'origin', filters.origin)
  appendText(query, 'partnerId', filters.partnerId)
  appendText(query, 'institutionId', filters.institutionId)
  appendText(query, 'nroPoliza', filters.nroPoliza)
  appendText(query, 'nroCredito', filters.nroCredito)

  if (filters.isPartner !== undefined) query.append('isPartner', String(filters.isPartner))
  if (filters.hasBankInfo !== undefined) query.append('hasBankInfo', String(filters.hasBankInfo))
  if (filters.signatureStatus !== undefined) {
    query.append('signatureStatus', filters.signatureStatus === null ? 'null' : filters.signatureStatus)
  }
  if (filters.insuranceToEvaluate?.trim()) {
    query.append('insuranceToEvaluate', filters.insuranceToEvaluate.trim().toUpperCase())
  }
  if (filters.minimumEstimatedAmountCLP !== undefined) {
    query.append('minimumEstimatedAmountCLP', String(Math.trunc(filters.minimumEstimatedAmountCLP)))
  }

  query.append('sort', filters.sort === 'old' ? 'old' : 'recent')
  query.append('page', String(filters.page ?? 1))
  query.append('limit', String(filters.limit ?? 20))
  return query
}

function normalizeStatus(value: unknown): RefundStatus | null {
  return typeof value === 'string' && value.trim()
    ? value.trim().toLowerCase() as RefundStatus
    : null
}

export function adaptHistoricalSearchResponse(payload: any): HistoricalSearchResponse {
  if (payload?.historical?.version !== HISTORICAL_SEARCH_VERSION) {
    throw new Error(HISTORICAL_SEARCH_UNSUPPORTED)
  }

  const items: RefundRequest[] = (Array.isArray(payload.items) ? payload.items : []).map((item: any) => {
    const currentStatus = normalizeStatus(item.currentStatus) ?? normalizeStatus(item.status)
    return {
      ...item,
      id: item.id || item._id,
      status: currentStatus,
      currentStatus,
      statusAtDate: normalizeStatus(item.statusAtDate),
      statusAtDateAt: item.statusAtDateAt ?? null,
      statusAtDateResolution: item.statusAtDateResolution,
      statusChangedSinceDate: item.statusChangedSinceDate ?? null,
    }
  })

  const pagination = payload.pagination ?? {}
  const page = Number(pagination.page) || 1
  const pageSize = Number(pagination.limit) || 20
  const total = Number(pagination.total) || 0
  const totalPages = Number(pagination.totalPages) || Math.max(1, Math.ceil(total / pageSize))

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    hasNext: typeof pagination.hasNext === 'boolean' ? pagination.hasNext : page < totalPages,
    hasPrev: typeof pagination.hasPrev === 'boolean' ? pagination.hasPrev : page > 1,
    historical: {
      ...payload.historical,
      unknownStatusCount: Number(payload.historical.unknownStatusCount) || 0,
    },
  }
}

export function historicalSearchErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (message === 'UNAUTHORIZED') return 'Tu sesión venció. Inicia sesión nuevamente para continuar.'
  if (message === 'HISTORICAL_SEARCH_FORBIDDEN') return 'No tienes acceso a la búsqueda histórica.'
  if (message === HISTORICAL_SEARCH_TIMEOUT) {
    return 'La búsqueda tardó demasiado. Acota las fechas o los filtros y vuelve a intentarlo.'
  }
  if (message === HISTORICAL_SEARCH_UNSUPPORTED) {
    return 'La búsqueda histórica aún no está disponible en el servicio desplegado.'
  }
  if (message === 'INVALID_HISTORICAL_QUERY') {
    return 'Revisa las fechas y los filtros ingresados.'
  }
  return message || 'No se pudo cargar la búsqueda histórica.'
}

export type CierreListQueryMode = 'historical' | 'search' | 'list' | 'none'

/** Con Estado en fecha activo solo existe el servicio histórico; nunca el normal. */
export function listQueryMode(historicalMode: boolean, useSearchEndpoint: boolean, historicalFiltersValid: boolean): CierreListQueryMode {
  if (historicalMode) return historicalFiltersValid ? 'historical' : 'none'
  return useSearchEndpoint ? 'search' : 'list'
}
