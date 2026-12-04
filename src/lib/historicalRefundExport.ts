import type { RefundRequest, RefundStatus, StatusHistoryEntry } from '@/types/refund'
import type { HistoricalSearchParams } from '@/services/refundAdminApi'
import { buildHistoricalSearchQuery, HISTORICAL_SEARCH_VERSION } from '@/lib/historicalRefundSearch'

export const HISTORICAL_EXPORT_VERSION = 'refund-status-history-export-v1'
export const HISTORICAL_EXPORT_TIMEOUT_MS = 90_000

export type HistoricalExportErrorCode =
  | 'INVALID_QUERY'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_AVAILABLE'
  | 'TOO_LARGE'
  | 'BUSY'
  | 'TIMEOUT'
  | 'INCOMPLETE'
  | 'UNSUPPORTED'
  | 'NETWORK'

export class HistoricalExportError extends Error {
  constructor(public code: HistoricalExportErrorCode) {
    super(code)
    this.name = 'HistoricalExportError'
  }
}

export interface HistoricalExportResult {
  items: RefundRequest[]
  total: number
  generatedAt: string
}

/** Mismos filtros que el listado histórico, sin page ni limit. */
export function buildHistoricalExportQuery(filters: HistoricalSearchParams): URLSearchParams {
  const query = buildHistoricalSearchQuery(filters)
  query.delete('page')
  query.delete('limit')
  return query
}

export function historicalExportErrorFromStatus(status: number, code?: string): HistoricalExportError {
  if (code === 'HISTORICAL_EXPORT_TOO_LARGE' || status === 413) return new HistoricalExportError('TOO_LARGE')
  if (code === 'HISTORICAL_EXPORT_BUSY' || status === 429) return new HistoricalExportError('BUSY')
  if (code === 'HISTORICAL_EXPORT_TIMEOUT' || status === 504) return new HistoricalExportError('TIMEOUT')
  if (status === 400) return new HistoricalExportError('INVALID_QUERY')
  if (status === 401) return new HistoricalExportError('UNAUTHORIZED')
  if (status === 403) return new HistoricalExportError('FORBIDDEN')
  if (status === 404) return new HistoricalExportError('NOT_AVAILABLE')
  return new HistoricalExportError('NETWORK')
}

const lower = (value: unknown): RefundStatus | null =>
  typeof value === 'string' && value.trim() ? (value.trim().toLowerCase() as RefundStatus) : null

/** Valida el contrato completo y adapta estados (MAYÚSCULAS → minúsculas) sin tocar el resto. */
export function adaptHistoricalExportResponse(payload: any): HistoricalExportResult {
  if (payload?.export?.version !== HISTORICAL_EXPORT_VERSION || payload?.historical?.version !== HISTORICAL_SEARCH_VERSION) {
    throw new HistoricalExportError('UNSUPPORTED')
  }
  const rawItems = payload.items
  if (payload.complete !== true || !Array.isArray(rawItems) || Number(payload.total) !== rawItems.length) {
    throw new HistoricalExportError('INCOMPLETE')
  }

  const items: RefundRequest[] = rawItems.map((item: any) => {
    const currentStatus = lower(item.currentStatus) ?? lower(item.status)
    const statusHistory: StatusHistoryEntry[] = (Array.isArray(item.statusHistory) ? item.statusHistory : [])
      .map((e: any) => ({ ...e, from: lower(e?.from), to: lower(e?.to) }))
      .sort((a: any, b: any) => new Date(a.at).getTime() - new Date(b.at).getTime())
    return {
      ...item,
      id: item.id || item._id,
      status: currentStatus,
      currentStatus,
      statusAtDate: lower(item.statusAtDate),
      statusAtDateAt: item.statusAtDateAt ?? null,
      statusChangedSinceDate: item.statusChangedSinceDate ?? null,
      statusHistory,
    }
  })

  return { items, total: items.length, generatedAt: String(payload.export.generatedAt ?? '') }
}

export function historicalExportErrorMessage(error: unknown): string {
  const code = error instanceof HistoricalExportError ? error.code : null
  switch (code) {
    case 'INVALID_QUERY': return 'Los filtros aplicados no son válidos para exportar. Revísalos y vuelve a buscar.'
    case 'UNAUTHORIZED': return 'Tu sesión venció. Inicia sesión nuevamente para continuar.'
    case 'FORBIDDEN': return 'No tienes permiso para exportar el cierre histórico.'
    case 'NOT_AVAILABLE': return 'La exportación histórica aún no está disponible en el servicio desplegado.'
    case 'TOO_LARGE': return 'El resultado es demasiado grande para exportarlo. Acota las fechas o los filtros.'
    case 'BUSY': return 'Hay otra exportación en curso. Espera un momento y vuelve a intentarlo.'
    case 'TIMEOUT': return 'La exportación tardó demasiado. Acota los filtros o vuelve a intentarlo.'
    case 'INCOMPLETE': return 'El servidor entregó una exportación incompleta. No se generó ningún archivo; vuelve a intentarlo.'
    case 'UNSUPPORTED': return 'El servidor respondió con una versión de exportación no compatible. No se generó ningún archivo.'
    default: return 'No se pudo preparar la exportación. Revisa tu conexión y vuelve a intentarlo.'
  }
}

type CiaMode = 'desgravamen' | 'cesantia'

/** Si los filtros aplicados fijan un seguro, el archivo CIA del otro seguro no corresponde. */
export function ciaDisabledReason(insuranceFilter: string | undefined, mode: CiaMode): string | undefined {
  const applied = insuranceFilter?.trim().toUpperCase()
  if (applied === 'DESGRAVAMEN' && mode === 'cesantia') return 'El resultado está filtrado por Desgravamen; no corresponde generar Cesantía.'
  if (applied === 'CESANTIA' && mode === 'desgravamen') return 'El resultado está filtrado por Cesantía; no corresponde generar Desgravamen.'
  return undefined
}
