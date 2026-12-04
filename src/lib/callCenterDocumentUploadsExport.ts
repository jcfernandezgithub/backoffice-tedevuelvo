import type { DocumentUploadFilters } from '@/lib/callCenterDocumentUploads'
import { formatUploadDate } from '@/lib/callCenterDocumentUploads'
import type { DocumentUploadResponse } from '@/services/callCenterDocumentUploadsApi'
import type { RefundRequest } from '@/types/refund'

type Loader = (filters: DocumentUploadFilters) => Promise<DocumentUploadResponse>

/** Reads every page of the applied filters sequentially (server max 100 per page). */
export async function fetchAllDocumentUploads(filters: DocumentUploadFilters, load: Loader): Promise<RefundRequest[]> {
  const items: RefundRequest[] = []
  for (let page = 1; ; page++) {
    const res = await load({ ...filters, page, limit: 100 })
    items.push(...res.items)
    if (res.items.length === 0 || items.length >= res.pagination.total) break
  }
  const seen = new Set<string>()
  return items.filter(i => (seen.has(i.publicId) ? false : (seen.add(i.publicId), true)))
}

export function documentUploadExportRows(items: RefundRequest[]) {
  return items.map(r => ({
    'ID solicitud': r.publicId,
    'Cliente': r.fullName,
    'RUT': r.rut,
    'Correo': r.email,
    'Teléfono': r.phone ?? '',
    'Institución': r.institutionId,
    'Monto estimado (CLP)': r.estimatedAmountCLP,
    'Documentos subidos en el rango': r.documentUploads?.countInRange ?? 0,
    'Último documento subido': formatUploadDate(r.documentUploads?.lastUploadedAtInRange),
    'Tipos de documento': (r.documentUploads?.kindsInRange ?? []).map(k => k.replace(/[-_]/g, ' ')).join(', '),
    'Fecha de creación': formatUploadDate(r.createdAt),
  }))
}
