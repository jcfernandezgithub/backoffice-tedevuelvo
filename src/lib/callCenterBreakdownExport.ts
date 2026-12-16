import * as XLSX from 'xlsx'
import type { DashboardCallCenterGroup } from '@/services/backofficeDashboardApi'

const userState = (active: boolean | null) => (active === null ? 'Desconocido' : active ? 'Activo' : 'Inactivo')

export function callCenterUserRows(groups: DashboardCallCenterGroup[]) {
  return groups.flatMap(g => g.byUser.map(u => ({
    'Call center': g.label,
    'Usuario': u.name ?? 'Sin identificar',
    'Correo': u.email ?? 'Sin identificar',
    'Estado': userState(u.active),
    'Solicitudes gestionadas': u.managedRequests,
    'Primas estimadas (CLP)': u.estimatedPremiumsCLP,
    'Ticket promedio (CLP)': u.averageTicketCLP,
    '% del call center': u.sharePct / 100,
  })))
}

export function callCenterSummaryRows(groups: DashboardCallCenterGroup[]) {
  return groups.map(g => ({
    'Call center': g.label,
    'Usuarios': g.byUser.length,
    'Solicitudes gestionadas': g.managedRequests,
    'Primas estimadas (CLP)': g.estimatedPremiumsCLP,
    'Ticket promedio (CLP)': g.averageTicketCLP,
    '% de las gestionadas': g.sharePct / 100,
  }))
}

function sheet(rows: Record<string, string | number>[]) {
  const ws = XLSX.utils.json_to_sheet(rows)
  const headers = Object.keys(rows[0] ?? {})
  ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 2, 14) }))
  const range = XLSX.utils.decode_range(ws['!ref'] ?? 'A1')
  headers.forEach((h, c) => {
    const fmt = h.includes('CLP') ? '$#,##0' : h.startsWith('%') ? '0.00%' : null
    if (!fmt) return
    for (let r = 1; r <= range.e.r; r++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })]
      if (cell) cell.z = fmt
    }
  })
  return ws
}

const safe = (s: string) => s.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31)

/** One group → its users. Several groups → summary sheet, all-users sheet and one sheet per call center. */
export function exportCallCenterBreakdown(groups: DashboardCallCenterGroup[], range: { from: string | null; to: string | null } | undefined) {
  const wb = XLSX.utils.book_new()
  if (groups.length > 1) {
    XLSX.utils.book_append_sheet(wb, sheet(callCenterSummaryRows(groups)), 'Resumen')
    XLSX.utils.book_append_sheet(wb, sheet(callCenterUserRows(groups)), 'Todos los usuarios')
  }
  const used = new Set(wb.SheetNames)
  for (const g of groups) {
    let name = safe(g.label) || 'Call center'
    for (let i = 2; used.has(name); i++) name = `${safe(g.label).slice(0, 28)} ${i}`
    used.add(name)
    XLSX.utils.book_append_sheet(wb, sheet(callCenterUserRows([g])), name)
  }
  const period = range?.from && range?.to ? `${range.from}_a_${range.to}` : new Date().toISOString().slice(0, 10)
  const prefix = groups.length === 1 ? `usuarios-${groups[0].label.toLowerCase().replace(/\s+/g, '-')}` : 'desglose-call-center'
  XLSX.writeFile(wb, `${prefix}-${period}.xlsx`)
}
