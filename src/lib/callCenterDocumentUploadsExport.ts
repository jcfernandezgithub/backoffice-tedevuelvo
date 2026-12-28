import type { DocumentUploadFilters } from '@/lib/callCenterDocumentUploads'
import { formatUploadDate } from '@/lib/callCenterDocumentUploads'
import { priorityLevelLabel } from '@/lib/callCenterPriority'
import type { DocumentUploadResponse } from '@/services/callCenterDocumentUploadsApi'
import type { RefundRequest } from '@/types/refund'

type Loader = (filters: DocumentUploadFilters) => Promise<DocumentUploadResponse>

/**
 * Lee todas las páginas de los filtros aplicados dentro de una única instantánea del servidor:
 * la primera página la crea y las siguientes reutilizan el token con los mismos filtros y orden.
 * Cualquier fallo, cambio de total o resultado incompleto lanza un error: nunca se entrega un archivo parcial.
 */
export async function fetchAllDocumentUploads(filters: DocumentUploadFilters, load: Loader): Promise<RefundRequest[]> {
  const fixed = { ...filters, limit: 100 }
  const first = await load({ ...fixed, page: 1, snapshotToken: 'create' })
  const token = first.meta?.snapshotToken
  if (!token) throw new Error('No se recibió la instantánea de exportación. Inténtalo nuevamente.')
  const total = first.pagination.total
  const formulaVersion = first.meta?.priority?.formulaVersion
  const items = [...first.items]
  const pages = Math.ceil(total / 100)
  for (let page = 2; page <= pages; page++) {
    const next = await load({ ...fixed, page, snapshotToken: token })
    if (next.meta?.snapshotToken !== token || next.meta?.priority?.formulaVersion !== formulaVersion) throw new Error('La instantánea o la versión del puntaje cambió. Vuelve a exportar desde el inicio.')
    if (next.pagination.total !== total) throw new Error('El resultado cambió durante la exportación. Vuelve a exportar.')
    items.push(...next.items)
  }
  if (items.length !== total) throw new Error('La exportación quedó incompleta. Vuelve a exportar.')
  return items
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
    'Puntaje comercial': r.priority?.score ?? '',
    'Nivel de prioridad': r.priority ? priorityLevelLabel(r.priority.level) : '',
    'Posición por prioridad': r.priority?.rank ?? '',
  }))
}
