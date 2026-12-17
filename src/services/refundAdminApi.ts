import { authService } from './authService'
import { assertPortablePolicy } from '@/lib/policyPortability'
import type {
  RefundRequest,
  RefundDocument,
  AdminQueryParams,
  AdminListResponse,
  AdminUpdateStatusDto,
  HistoricalSearchResponse,
} from '@/types/refund'
import {
  adaptHistoricalSearchResponse,
  buildHistoricalSearchQuery,
  HISTORICAL_SEARCH_TIMEOUT,
} from '@/lib/historicalRefundSearch'

const API_BASE_URL = 'https://tedevuelvo-app-be.onrender.com/api/v1'
import {
  adaptHistoricalExportResponse,
  buildHistoricalExportQuery,
  HistoricalExportError,
  historicalExportErrorFromStatus,
  HISTORICAL_EXPORT_TIMEOUT_MS,
  type HistoricalExportResult,
} from '@/lib/historicalRefundExport'

const HISTORICAL_REQUEST_TIMEOUT_MS = 25_000

// Normalizar el status del servicio a nuestro formato interno
function normalizeStatus(status: string): string {
  return status.toLowerCase()
}

// Formatear fecha de YYYY-MM-DD a dd/mm/aaaa
function formatDateForApi(dateStr: string): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-')
  return `${day}/${month}/${year}`
}

export interface SearchParams {
  q?: string
  status?: string
  origin?: string
  sort?: 'recent' | 'old'
  preset?: 'today' | 'yesterday' | 'week' | 'month'
  from?: string
  to?: string
  page?: number
  limit?: number
  signatureStatus?: 'signed' | null
  insuranceToEvaluate?: string
  isPartner?: 0 | 1
  hasBankInfo?: 0 | 1
  partnerId?: string
  minimumEstimatedAmountCLP?: number
  /** Solo la exportación general: pide las tres columnas calculadas por el servidor. */
  includeExportMetadata?: boolean
}

export interface HistoricalSearchParams extends SearchParams {
  from: string
  to: string
  institutionId?: string
  nroPoliza?: string
  nroCredito?: string
}

export interface SearchResponse {
  items: RefundRequest[]
  pagination: {
    page: number
    limit: number
    total: number
  }
}

class RefundAdminApiClient {
  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = authService.getAccessToken()
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  }

  async search(params: SearchParams, signal?: AbortSignal): Promise<AdminListResponse> {
    return this.searchInternal(params, 'search', signal)
  }

  async searchByUpdatedAt(params: SearchParams, signal?: AbortSignal): Promise<AdminListResponse> {
    return this.searchInternal(params, 'search-by-updated-at', signal)
  }

  async searchHistorical(params: HistoricalSearchParams, signal?: AbortSignal): Promise<HistoricalSearchResponse> {
    const controller = new AbortController()
    let timedOut = false
    const abortFromParent = () => controller.abort(signal?.reason)
    if (signal?.aborted) abortFromParent()
    else signal?.addEventListener('abort', abortFromParent, { once: true })
    const timeout = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, HISTORICAL_REQUEST_TIMEOUT_MS)

    try {
      const query = buildHistoricalSearchQuery(params)
      const response = await fetch(`${API_BASE_URL}/refund-requests/admin/search-historical?${query}`, {
        headers: await this.getAuthHeaders(),
        signal: controller.signal,
      })

      if (response.status === 401) throw new Error('UNAUTHORIZED')
      if (response.status === 403) throw new Error('HISTORICAL_SEARCH_FORBIDDEN')
      if (response.status === 504) throw new Error(HISTORICAL_SEARCH_TIMEOUT)
      if (response.status === 400) throw new Error('INVALID_HISTORICAL_QUERY')
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Error al buscar el cierre histórico' }))
        throw new Error(error.message || 'Error al buscar el cierre histórico')
      }

      return adaptHistoricalSearchResponse(await response.json())
    } catch (error) {
      if (timedOut) throw new Error(HISTORICAL_SEARCH_TIMEOUT)
      throw error
    } finally {
      clearTimeout(timeout)
      signal?.removeEventListener('abort', abortFromParent)
    }
  }

  /** Exportación completa del universo histórico filtrado: una sola llamada, sin page/limit. */
  async exportHistorical(params: HistoricalSearchParams, signal?: AbortSignal): Promise<HistoricalExportResult> {
    const controller = new AbortController()
    let timedOut = false
    const abortFromParent = () => controller.abort(signal?.reason)
    if (signal?.aborted) abortFromParent()
    else signal?.addEventListener('abort', abortFromParent, { once: true })
    const timeout = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, HISTORICAL_EXPORT_TIMEOUT_MS)

    try {
      const query = buildHistoricalExportQuery(params)
      const response = await fetch(`${API_BASE_URL}/refund-requests/admin/export-historical?${query}`, {
        headers: await this.getAuthHeaders(),
        signal: controller.signal,
        cache: 'no-store',
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw historicalExportErrorFromStatus(response.status, body?.code ?? body?.error)
      }
      return adaptHistoricalExportResponse(await response.json())
    } catch (error) {
      if (timedOut) throw new HistoricalExportError('TIMEOUT')
      if (signal?.aborted) throw error
      if (error instanceof HistoricalExportError) throw error
      throw new HistoricalExportError('NETWORK')
    } finally {
      clearTimeout(timeout)
      signal?.removeEventListener('abort', abortFromParent)
    }
  }

  private async searchInternal(params: SearchParams, endpoint: 'search' | 'search-by-updated-at', signal?: AbortSignal): Promise<AdminListResponse> {
    const query = new URLSearchParams()
    
    if (params.q) query.append('q', params.q)
    if (params.status) query.append('status', params.status.toUpperCase())
    if (params.origin) query.append('origin', params.origin)
    if (params.sort) query.append('sort', params.sort)
    if (params.preset) query.append('preset', params.preset)
    if (params.from) query.append('from', formatDateForApi(params.from))
    if (params.to) query.append('to', formatDateForApi(params.to))
    if (params.page) query.append('page', String(params.page))
    if (params.limit) query.append('limit', String(params.limit))
    if (params.signatureStatus === 'signed') query.append('signatureStatus', 'signed')
    else if (params.signatureStatus === null) query.append('signatureStatus', 'null')
    if (params.insuranceToEvaluate) query.append('insuranceToEvaluate', params.insuranceToEvaluate.toUpperCase())
    if (params.isPartner !== undefined) query.append('isPartner', String(params.isPartner))
    if (params.hasBankInfo !== undefined) query.append('hasBankInfo', String(params.hasBankInfo))
    if (params.partnerId) query.append('partnerId', params.partnerId)
    if (params.minimumEstimatedAmountCLP !== undefined && params.minimumEstimatedAmountCLP !== null) {
      query.append('minimumEstimatedAmountCLP', String(params.minimumEstimatedAmountCLP))
    }

    if (params.includeExportMetadata && endpoint === 'search-by-updated-at') query.append('includeExportMetadata', 'true')

    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/${endpoint}?${query}`, {
      headers: await this.getAuthHeaders(),
      signal,
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al buscar refunds' }))
      throw new Error(error.message || 'Error al buscar refunds')
    }

    const responseData: SearchResponse = await response.json()
    
    // Normalizar estados y adaptar respuesta
    const items = (responseData.items || []).map((item: any) => ({
      ...item,
      id: item.id || item._id,
      status: normalizeStatus(item.status)
    }))
    
    const pagination = responseData.pagination || { page: 1, limit: 20, total: 0 }
    
    return {
      total: pagination.total,
      page: pagination.page,
      pageSize: pagination.limit,
      totalPages: Math.ceil(pagination.total / pagination.limit) || 1,
      hasNext: pagination.page * pagination.limit < pagination.total,
      hasPrev: pagination.page > 1,
      items
    }
  }

  async list(params: AdminQueryParams, signal?: AbortSignal): Promise<AdminListResponse> {
    const query = new URLSearchParams()
    
    // Mapear parámetros al nuevo endpoint listV2
    query.append('page', String(params.page || 1))
    query.append('limit', String(params.pageSize || 20))
    
    // Pasar filtros adicionales si el backend los soporta
    if (params.search) query.append('search', params.search)
    if (params.status) query.append('status', params.status.toUpperCase())
    if (params.from) query.append('since', params.from)
    if (params.to) query.append('to', params.to)
    if (params.sort) query.append('sort', params.sort)
    if (params.includeExportMetadata) query.append('includeExportMetadata', 'true')

    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/listV2?${query}`, {
      headers: await this.getAuthHeaders(),
      signal,
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar refunds' }))
      throw new Error(error.message || 'Error al cargar refunds')
    }

    const responseData = await response.json()
    
    // Adaptar respuesta del nuevo formato a nuestro formato interno
    // El nuevo endpoint retorna: { data: [...], meta: { page, limit, total, pages, hasNext, hasPrev } }
    const items = (responseData.data || []).map((item: any) => ({
      ...item,
      id: item.id || item._id,
      status: normalizeStatus(item.status)
    }))
    
    const meta = responseData.meta || {}
    
    return {
      total: meta.total || items.length,
      page: meta.page || params.page || 1,
      pageSize: meta.limit || params.pageSize || 20,
      totalPages: meta.pages || 1,
      hasNext: meta.hasNext || false,
      hasPrev: meta.hasPrev || false,
      items
    }
  }

  async getById(publicId: string): Promise<RefundRequest> {
    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/detail/${publicId}`, {
      headers: await this.getAuthHeaders(),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar detalle' }))
      throw new Error(error.message || 'Error al cargar detalle')
    }

    const data = await response.json()
    return {
      ...data,
      status: normalizeStatus(data.status),
      statusHistory: Array.isArray(data.statusHistory)
        ? data.statusHistory.map((entry: any) => ({
            ...entry,
            from: entry.from ? normalizeStatus(entry.from) : null,
            to: normalizeStatus(entry.to),
          }))
        : data.statusHistory,
    }
  }

  async updateStatus(id: string, dto: AdminUpdateStatusDto): Promise<RefundRequest> {
    // Convertir el status a mayúsculas para el backend
    const backendDto = {
      ...dto,
      status: dto.status.toUpperCase()
    }
    
    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/${id}/status`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(backendDto),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar estado' }))
      throw new Error(error.message || 'Error al actualizar estado')
    }

    const data = await response.json()
    return {
      ...data,
      status: normalizeStatus(data.status)
    }
  }

  async listDocs(publicId: string, kinds?: string[]): Promise<RefundDocument[]> {
    const query = kinds?.length ? `?kinds=${kinds.join(',')}` : ''
    const response = await fetch(
      `${API_BASE_URL}/refund-requests/admin/${publicId}/refund-documents${query}`,
      {
        headers: await this.getAuthHeaders(),
      }
    )

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar documentos' }))
      throw new Error(error.message || 'Error al cargar documentos')
    }

    const data = await response.json()
    // Normalizar _id → id (MongoDB usa _id)
    return (Array.isArray(data) ? data : []).map((doc: any) => ({
      ...doc,
      id: doc._id || doc.id,
    }))
  }

  async downloadDoc(publicId: string, docId: string): Promise<void> {
    const headers = await this.getAuthHeaders()
    const url = `${API_BASE_URL}/refund-requests/admin/${publicId}/refund-documents/${docId}`
    
    try {
      const response = await fetch(url, { headers })
      
      if (!response.ok) {
        throw new Error('Error al descargar documento')
      }
      
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      
      // Extraer nombre del archivo del header o usar ID
      const contentDisposition = response.headers.get('Content-Disposition')
      const filenameMatch = contentDisposition?.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      const filename = filenameMatch ? filenameMatch[1].replace(/['"]/g, '') : `documento-${docId}`
      
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Liberar memoria
      URL.revokeObjectURL(blobUrl)
    } catch (error) {
      console.error('Error downloading document:', error)
      throw error
    }
  }

  async updateData(id: string, data: Record<string, any>): Promise<RefundRequest> {
    assertPortablePolicy(data.calculationSnapshot?.nroPoliza)
    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/${id}/update`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar datos' }))
      throw new Error(error.message || 'Error al actualizar datos')
    }

    const result = await response.json()
    return { ...result, status: normalizeStatus(result.status) }
  }

  async assignFolio(publicId: string, reassign = false): Promise<{ ok: boolean; publicId: string; nroFolio: string; alreadyAssigned: boolean; reassigned?: boolean }> {
    return this.assignFolioInternal(publicId, reassign)
  }

  /**
   * Actualización parcial de datos personales del snapshot.
   * Solo envía los campos definidos (no manda undefined ni reemplaza el objeto completo).
   */
  async updatePersonalInformation(
    publicId: string,
    data: { sexo?: string; direccion?: string; comuna?: string; cuotaActual?: number }
  ): Promise<RefundRequest> {
    const payload: Record<string, string | number> = {}
    if (typeof data.sexo === 'string' && data.sexo.trim() !== '') payload.sexo = data.sexo.trim()
    if (typeof data.direccion === 'string' && data.direccion.trim() !== '') payload.direccion = data.direccion.trim()
    if (typeof data.comuna === 'string' && data.comuna.trim() !== '') payload.comuna = data.comuna.trim()
    if (typeof data.cuotaActual === 'number' && Number.isFinite(data.cuotaActual)) payload.cuotaActual = data.cuotaActual

    if (Object.keys(payload).length === 0) {
      throw new Error('No hay datos personales para actualizar')
    }

    const response = await fetch(`${API_BASE_URL}/refund-requests/${publicId}/personal-information`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(payload),
    })

    console.log('[personal-information] PATCH', publicId, payload, '->', response.status)

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar datos personales' }))
      throw new Error(error.message || 'Error al actualizar datos personales')
    }

    const result = await response.json().catch(() => ({}))
    return result?.status ? { ...result, status: normalizeStatus(result.status) } : result
  }

  private async assignFolioInternal(publicId: string, reassign = false): Promise<{ ok: boolean; publicId: string; nroFolio: string; alreadyAssigned: boolean; reassigned?: boolean }> {
    const query = reassign ? '?reassign=true' : ''
    const response = await fetch(`${API_BASE_URL}/refund-requests/admin/${publicId}/assign-folio${query}`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al asignar folio' }))
      throw new Error(error.message || 'Error al asignar folio')
    }

    return response.json()
  }

  async listByPartner(partnerId: string): Promise<RefundRequest[]> {
    const response = await fetch(`${API_BASE_URL}/partner-refunds/partner/${partnerId}`, {
      headers: await this.getAuthHeaders(),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar solicitudes del partner' }))
      throw new Error(error.message || 'Error al cargar solicitudes del partner')
    }

    const data = await response.json()
    
    // Normalizar los estados en la respuesta
    if (Array.isArray(data)) {
      return data.map(item => ({
        ...item,
        status: normalizeStatus(item.status)
      }))
    }
    
    return data
  }

  async resendScheduledPaymentEmail(
    id: string,
    payload: {
      nombre_cliente: string
      email: string
      idSolicitud: string
      monto_aprobado: number
      estado: string
      linkAccion: string
    }
  ): Promise<{ ok: boolean; data: any }> {
    const response = await fetch(
      `${API_BASE_URL}/refund-requests/admin/${id}/resend-scheduled-payment-email`,
      {
        method: 'PATCH',
        headers: await this.getAuthHeaders(),
        body: JSON.stringify(payload),
      }
    )

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al enviar solicitud de datos bancarios' }))
      throw new Error(error.message || 'Error al enviar solicitud de datos bancarios')
    }

    return response.json()
  }

  async getDashboardCounts(params: { since?: string; to?: string } = {}): Promise<DashboardCountsResponse> {
    const query = new URLSearchParams()
    if (params.since) query.append('since', params.since)
    if (params.to) query.append('to', params.to)

    const qs = query.toString()
    const url = `${API_BASE_URL}/refund-requests/admin/dashboard-counts${qs ? `?${qs}` : ''}`

    const response = await fetch(url, {
      headers: await this.getAuthHeaders(),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar dashboard counts' }))
      throw new Error(error.message || 'Error al cargar dashboard counts')
    }

    return response.json()
  }

  async getFinancialSummary(params: { since?: string; to?: string } = {}): Promise<FinancialSummaryResponse> {
    const query = new URLSearchParams()
    if (params.since) query.append('since', params.since)
    if (params.to) query.append('to', params.to)

    const qs = query.toString()
    const url = `${API_BASE_URL}/dashboard/financial-summary${qs ? `?${qs}` : ''}`

    const response = await fetch(url, {
      headers: await this.getAuthHeaders(),
    })

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar financial-summary' }))
      throw new Error(error.message || 'Error al cargar financial-summary')
    }

    return response.json()
  }

  async getRequestsTimeseries(params: {
    since?: string
    to?: string
    granularity?: 'day' | 'week' | 'month'
  } = {}): Promise<RequestsTimeseriesResponse> {
    const query = new URLSearchParams()
    if (params.since) query.append('since', params.since)
    if (params.to) query.append('to', params.to)
    if (params.granularity) query.append('granularity', params.granularity)

    const qs = query.toString()
    const url = `${API_BASE_URL}/dashboard/requests-timeseries${qs ? `?${qs}` : ''}`

    const response = await fetch(url, { headers: await this.getAuthHeaders() })
    if (response.status === 401) throw new Error('UNAUTHORIZED')
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar requests-timeseries' }))
      throw new Error(error.message || 'Error al cargar requests-timeseries')
    }
    return response.json()
  }

  async getStatusDistribution(params: { since?: string; to?: string } = {}): Promise<StatusDistributionResponse> {
    const query = new URLSearchParams()
    if (params.since) query.append('since', params.since)
    if (params.to) query.append('to', params.to)

    const qs = query.toString()
    const url = `${API_BASE_URL}/dashboard/status-distribution${qs ? `?${qs}` : ''}`

    const response = await fetch(url, { headers: await this.getAuthHeaders() })
    if (response.status === 401) throw new Error('UNAUTHORIZED')
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al cargar status-distribution' }))
      throw new Error(error.message || 'Error al cargar status-distribution')
    }
    return response.json()
  }
}

// Tipos flexibles para la respuesta del endpoint dashboard-counts.
// Cada métrica puede llegar como número simple o como objeto con desglose.
export interface DashboardMetric {
  total?: number
  signed?: number
  pending?: number
  withBank?: number
  withoutBank?: number
  overdue?: number
  // Alias usados por el backend actual
  actionRequired?: number
  transferPending?: number
  missingTransferData?: number
  byInstitution?: Array<{
    institutionId?: string
    institution?: string
    displayName?: string
    name?: string
    count?: number
    total?: number
    overdueCount?: number
    alert?: number
  }>
}

export type DashboardMetricValue = number | DashboardMetric

export interface DashboardCountsResponse {
  qualification: DashboardMetricValue
  documentsReceived: DashboardMetricValue
  entered: DashboardMetricValue
  approved: DashboardMetricValue
  rejected: DashboardMetricValue
  scheduledPayment: DashboardMetricValue
  paid: DashboardMetricValue
}

// Respuesta del endpoint /api/v1/dashboard/financial-summary.
// Soportamos varios nombres de campos para tolerar ligeras variaciones del backend.
export interface FinancialSummaryResponse {
  // Monto total a pagar (solicitudes en pago programado)
  totalToPay?: number
  totalToPayAmount?: number
  scheduledPaymentAmount?: number
  toPayAmount?: number
  totalToPayCount?: number
  scheduledCount?: number
  scheduledPaymentCount?: number

  // Monto total primas (solicitudes en pago programado)
  totalScheduledPremium?: number | { amount?: number; count?: number; description?: string; title?: string }
  totalScheduledPremiumAmount?: number
  totalScheduledPremiumCount?: number

  // Monto total solicitado (devolución estimada de solicitudes ingresadas/submitted)
  totalSubmittedSaving?: number | { amount?: number; count?: number; description?: string; title?: string }
  totalSubmittedSavingAmount?: number
  totalSubmittedSavingCount?: number

  // Monto total estimado de primas por emitir (solicitudes ingresadas/submitted)
  totalSubmittedPremium?: number | { amount?: number; count?: number; description?: string; title?: string }
  totalSubmittedPremiumAmount?: number
  totalSubmittedPremiumCount?: number


  // Monto total pagado a clientes
  totalPaid?: number
  totalPaidAmount?: number
  paidAmount?: number
  totalPaidCount?: number
  paidCount?: number

  // Prima total emitida
  totalPremium?: number
  totalIssuedPremium?: number | { amount?: number; count?: number; description?: string; title?: string }
  totalIssuedPremiumAmount?: number
  totalIssuedPremiumCount?: number
  emittedPremium?: number
  premiumAmount?: number

  // Permite campos adicionales que retorne el backend sin romper el tipado
  [key: string]: any
}

export const refundAdminApi = new RefundAdminApiClient()

// ── Respuesta de /api/v1/dashboard/requests-timeseries ───────────────────────
export interface RequestsTimeseriesBucket {
  bucket: string
  bucketStart: string
  bucketLabel: string
  count: number
  estimatedAmount: number
  paidAmount: number
}

export interface RequestsTimeseriesResponse {
  granularity: 'day' | 'week' | 'month'
  since?: string
  to?: string
  totals?: {
    count?: number
    estimatedAmount?: number
    paidAmount?: number
  }
  series: RequestsTimeseriesBucket[]
}

// ── Respuesta de /api/v1/dashboard/status-distribution ───────────────────────
export interface StatusDistributionItem {
  status: string
  label: string
  count: number
  percentage: number
  estimatedAmount: number
}

export interface StatusDistributionResponse {
  total: number
  items: StatusDistributionItem[]
}
