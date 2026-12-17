import type { RefundRequest } from '@/types/refund'

/** Datos que el servidor calcula cuando la exportación general pide `includeExportMetadata=true`. */
export interface RefundExportMetadata {
  lastStatusMovementAt: string | null
  lastUploadedDocumentKinds: string[]
  lastStatusComment: string | null
}

export const EXPORT_METADATA_HEADERS = [
  'Fecha del último movimiento de estado',
  'Tipo del último documento subido',
  'Último comentario del historial de estados',
] as const

const KIND_LABELS: Record<string, string> = {
  'id-front': 'Cédula frontal',
  'id-back': 'Cédula trasera',
  'cedula-frente': 'Cédula frontal',
  'cedula-trasera': 'Cédula trasera',
  'signed-mandate': 'Mandato',
  attachment: 'Adjunto',
  'carta-de-corte': 'Carta de corte',
  'carta-de-corte-cesantia': 'Carta de corte (Cesantía)',
  'carta-de-corte-desgravamen': 'Carta de corte (Desgravamen)',
  'certificado-de-cobertura': 'Certificado de cobertura',
  'certificado-de-cobertura-cesantia': 'Certificado de cobertura (Cesantía)',
  'certificado-de-cobertura-desgravamen': 'Certificado de cobertura (Desgravamen)',
  otros: 'Otros',
}

const chileDateTime = new Intl.DateTimeFormat('es-CL', {
  timeZone: 'America/Santiago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Fecha y hora en horario de Chile, igual en cualquier computador. */
export function formatLastMovement(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? String(iso) : chileDateTime.format(date)
}

/** True solo si el servidor envió los tres campos (aunque vengan en null o vacíos). */
export function hasExportMetadata(row: unknown): boolean {
  const r = row as Partial<RefundExportMetadata> | null
  return !!r
    && 'lastStatusMovementAt' in r
    && 'lastStatusComment' in r
    && Array.isArray(r.lastUploadedDocumentKinds)
}

/** Las tres columnas finales del Excel. El comentario se exporta tal como llega, sin recortes. */
export function exportMetadataCells(refund: RefundRequest): Record<(typeof EXPORT_METADATA_HEADERS)[number], string> {
  const meta = refund as unknown as Partial<RefundExportMetadata>
  const kinds = Array.isArray(meta.lastUploadedDocumentKinds) ? meta.lastUploadedDocumentKinds : []
  return {
    'Fecha del último movimiento de estado': formatLastMovement(meta.lastStatusMovementAt),
    'Tipo del último documento subido': kinds.map(k => KIND_LABELS[k] ?? k).join(', '),
    'Último comentario del historial de estados': meta.lastStatusComment ?? '',
  }
}
