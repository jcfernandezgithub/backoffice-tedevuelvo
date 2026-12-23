export type RefundStatus =
  | 'simulated'
  | 'requested'
  | 'qualifying'
  | 'docs_pending'
  | 'docs_received'
  | 'submitted'
  | 'approved'
  | 'rejected'
  | 'payment_scheduled'
  | 'paid'
  | 'canceled'
  | 'datos_sin_simulacion'

export interface StatusHistoryEntry {
  at: string
  from: RefundStatus | null
  to: RefundStatus
  note?: string
  by?: string
  byName?: string | null
  byType?: 'USER' | 'SYSTEM' | 'UNKNOWN'
  byResolution?: 'SNAPSHOT' | 'LOOKUP' | 'UNAVAILABLE' | 'NOT_RECORDED' | 'SYSTEM'
  realAmount?: number
}

export interface BankInfo {
  bank?: string
  accountType?: string
  accountNumber?: string
}

export interface RefundRequest {
  documentUploads?: { countInRange: number; lastUploadedAtInRange: string; kindsInRange: string[] }
  /** Prioridad comercial (cc-priority-v1), solo en Call Center › Documentos subidos. */
  priority?: import('@/lib/callCenterPriority').CommercialPriority
  id: string
  publicId: string
  status: RefundStatus
  currentStatus?: RefundStatus
  statusAtDate?: RefundStatus | null
  statusAtDateAt?: string | null
  statusAtDateResolution?: 'HISTORY' | 'UNKNOWN'
  statusChangedSinceDate?: boolean | null
  statusHistory: StatusHistoryEntry[]
  fullName: string
  email: string
  rut: string
  phone?: string
  birthdate?: string
  age?: number
  institutionId: string
  estimatedAmountCLP: number
  currency: string
  calculationSnapshot?: any
  createdAt: string
  updatedAt: string
  signatureUrl?: string
  hasSignedPdf?: boolean
  signedPdfUrl?: string
  signUrl?: string
  signedAt?: string
  signatureStatus?: string
  signatureSignedAt?: string
  signaturePdfKey?: string
  signedPdfS3Key?: string
  experianSignUrl?: string
  experianGroupId?: string
  experianDocumentId?: string
  signatureProvider?: string
  clientTokenHash?: string
  partnerId?: string | null
  partnerUserId?: string | null
  source?: string | null
  bankInfo?: BankInfo
  hasPendingBankChange?: boolean
  cloned?: boolean
  siblingId?: string
  // Datos personales / de crédito (PATCH /personal-information)
  sexo?: string | null
  direccion?: string | null
  comuna?: string | null
  cuotaActual?: number | null
  valorTasa?: number | null
}

export interface RefundDocument {
  id: string
  kind: string
  key: string
  contentType: string
  size: number
  createdAt: string
}

export interface AdminQueryParams {
  search?: string
  email?: string
  rut?: string
  publicId?: string
  status?: RefundStatus
  from?: string
  to?: string
  page?: number
  pageSize?: number
  sort?: 'createdAt:desc' | 'createdAt:asc' | 'status:asc' | 'status:desc'
  /** Solo la exportación general: pide las tres columnas calculadas por el servidor. */
  includeExportMetadata?: boolean
}

export interface AdminListResponse {
  total: number
  page: number
  pageSize: number
  totalPages?: number
  hasNext?: boolean
  hasPrev?: boolean
  items: RefundRequest[]
}

export interface HistoricalSearchMetadata {
  version: 'refund-status-history-v1'
  mode: 'PERIOD_MOVEMENTS'
  timezone: 'America/Santiago'
  from: string
  to: string
  cutoffExclusive: string
  unknownStatusCount: number
  otherFields: 'CURRENT'
  durationMs?: number
}

export interface HistoricalSearchResponse extends AdminListResponse {
  historical: HistoricalSearchMetadata
}

export interface AdminUpdateStatusDto {
  status: RefundStatus
  note?: string
  by?: string
  force?: boolean
  realAmount?: number
}
