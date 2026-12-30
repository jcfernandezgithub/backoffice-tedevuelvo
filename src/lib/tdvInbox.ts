import type { Usuario } from '@/types/domain'
import { hasPageAccess } from '@/lib/pageAccess'

export interface TdvInboxEmail {
  id: string
  threadId: string | null
  remitente: string
  asunto: string
  institucion: string | null
  tipoInstitucion: string | null
  clasificacion: string
  numeroRequerimiento: string | null
  revisarContenido: boolean
  tieneExtracto: boolean
  fechaRecepcion: string | null
  leido: boolean
  minutosSinLeer: number | null
  prioridad: string
  urlGmail: string
}
export interface TdvInboxIndicators { sinLeer: number; recientes: number; pendientes: number; atencion: number; criticos: number; sinFecha: number }
export interface TdvInboxResponse {
  success: true
  fechaConsulta: string | null
  zonaHoraria: string
  indicadores: TdvInboxIndicators
  desglose: { porInstitucion: Record<string, number>; porClasificacion: Record<string, number>; sinExtracto: number; conReferencia: number; paraRevisar: number }
  correos: TdvInboxEmail[]
}

export const TDV_INBOX_QUERY_KEY = 'tdv-inbox'
export const TDV_INBOX_INTERVAL_MS = 10 * 60_000
export const TDV_INBOX_GMAIL_ACCOUNT = 'administracion@tedevuelvo.cl'

/** Enlaces a Gmail bloqueados por ahora: se muestran deshabilitados hasta que se reactiven. */
export const GMAIL_LINKS_ENABLED: boolean = false

/** Texto que explica por qué el enlace a Gmail no se puede usar todavía. */
export const GMAIL_LINKS_DISABLED_NOTE =
  'Temporalmente deshabilitado. Para ver el correo, entra a Gmail con la cuenta administracion@tedevuelvo.cl y búscalo por su asunto o número de requerimiento.'

/** Presentación solamente: el servidor vuelve a validar el permiso. */
export function canSeeInbox(user: Usuario | null) {
  if (!user || user.email.trim().toLowerCase() === 'admin@callcenter.cl' || user.partnerId || user.partnerUserId) return false
  return hasPageAccess(user.pages, 'OPERACION', user.rol) || user.rol === 'ADMIN'
}

export type InboxPriority = 'CRITICO' | 'ATENCION' | 'PENDIENTE' | 'RECIENTE' | 'SIN_FECHA'
export const priorityMeta: Record<InboxPriority, { label: string; range: string; dot: string; tint: string; order: number }> = {
  RECIENTE: { label: 'Recientes', range: 'Menos de 15 min', dot: 'bg-inbox-recent', tint: 'border-inbox-recent/40 bg-inbox-recent/10', order: 3 },
  PENDIENTE: { label: 'Pendientes', range: '15 a 29 min', dot: 'bg-inbox-pending', tint: 'border-inbox-pending/50 bg-inbox-pending/10', order: 2 },
  ATENCION: { label: 'Atención', range: '30 a 59 min', dot: 'bg-inbox-attention', tint: 'border-inbox-attention/40 bg-inbox-attention/10', order: 1 },
  CRITICO: { label: 'Críticos', range: '60 min o más', dot: 'bg-inbox-critical', tint: 'border-inbox-critical/40 bg-inbox-critical/10', order: 0 },
  SIN_FECHA: { label: 'Sin fecha', range: '', dot: 'bg-muted-foreground', tint: 'border-border bg-muted', order: 4 },
}
export const prioritySingular: Record<InboxPriority, string> = { RECIENTE: 'Reciente', PENDIENTE: 'Pendiente', ATENCION: 'Atención', CRITICO: 'Crítico', SIN_FECHA: 'Sin fecha' }

const plain = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export function normalizePriority(value: string): InboxPriority {
  const key = plain(value)
  if (key.startsWith('crit')) return 'CRITICO'
  if (key.startsWith('aten')) return 'ATENCION'
  if (key.startsWith('pend')) return 'PENDIENTE'
  if (key.startsWith('rec')) return 'RECIENTE'
  return 'SIN_FECHA'
}

const labels: Record<string, string> = {
  ACUSE_RECIBO: 'Acuse de recibo',
  RESPUESTA_PORTABILIDAD: 'Respuesta de portabilidad',
  RESPUESTA_REQUERIMIENTO: 'Respuesta a requerimiento',
  OBSERVACION_DOCUMENTAL: 'Observación documental',
  POSIBLE_RECHAZO: 'Posible rechazo',
  POLIZA_ANULADA: 'Póliza anulada',
  EMISION_POLIZA: 'Emisión de póliza',
  ENVIO_POLIZA: 'Envío de póliza',
  SEGUIMIENTO_TICKET: 'Seguimiento de ticket',
  GESTION_TICKET: 'Gestión de ticket',
  RESPUESTA_AUTOMATICA: 'Respuesta automática',
  PORTABILIDAD_O_SEGURO: 'Portabilidad o seguro',
  REVISAR: 'Requiere revisión',
  OTRO: 'Otro tipo de comunicación',
  SIN_IDENTIFICAR: 'Institución por identificar',
}
/** Traduce clasificaciones y tipos; los identificadores nuevos quedan legibles sin cambiar código. */
export function inboxLabel(code: string) {
  if (labels[code]) return labels[code]
  const text = code.replace(/_+/g, ' ').trim().toLowerCase()
  return text ? text[0].toUpperCase() + text.slice(1) : labels.OTRO
}
export const institutionKey = (email: TdvInboxEmail) => email.institucion ?? 'SIN_IDENTIFICAR'
export const institutionLabel = (key: string) => (key === 'SIN_IDENTIFICAR' ? labels.SIN_IDENTIFICAR : key)

export type InboxSort = 'oldest' | 'newest' | 'institution' | 'priority'
export interface InboxFilters { search: string; institution: string; classification: string; priority: InboxPriority | ''; review: boolean; from: string; to: string }
export const emptyInboxFilters: InboxFilters = { search: '', institution: '', classification: '', priority: '', review: false, from: '', to: '' }

const TZ = 'America/Santiago'
const partsFormat = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
function santiagoParts(date: Date) {
  return Object.fromEntries(partsFormat.formatToParts(date).map((p) => [p.type, p.value])) as Record<'weekday' | 'year' | 'month' | 'day' | 'hour' | 'minute', string>
}
const validDate = (value: string | null) => { const d = value ? new Date(value) : null; return d && !Number.isNaN(d.getTime()) ? d : null }

/** Lunes a viernes, 09:00 a 19:00 inclusive, hora de Chile. */
export function isInboxOperatingTime(date = new Date()) {
  const p = santiagoParts(date)
  const minutes = Number(p.hour) * 60 + Number(p.minute)
  return p.weekday !== 'Sat' && p.weekday !== 'Sun' && minutes >= 540 && minutes <= 1140
}

const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export function formatInboxDate(value: string | number | null, separator = ' · ') {
  const date = typeof value === 'number' ? new Date(value) : validDate(value)
  if (!date) return 'Fecha no disponible'
  const p = santiagoParts(date)
  return `${Number(p.day)} ${months[Number(p.month) - 1]} ${p.year}${separator}${p.hour}:${p.minute}`
}
export function formatWorkMinutes(minutes: number | null) {
  if (minutes === null) return 'Sin dato'
  const total = Math.floor(minutes), h = Math.floor(total / 60), m = total % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}

export function filterInbox(emails: TdvInboxEmail[], f: InboxFilters, sort: InboxSort) {
  const search = plain(f.search.trim())
  const time = (e: TdvInboxEmail) => validDate(e.fechaRecepcion)?.getTime() ?? null
  const byDate = (a: TdvInboxEmail, b: TdvInboxEmail, direction = 1) => {
    const x = time(a), y = time(b)
    return x === null ? (y === null ? 0 : 1) : y === null ? -1 : (x - y) * direction
  }
  return emails.filter((e) => {
    if (search && ![e.asunto, e.remitente, institutionLabel(institutionKey(e)), e.numeroRequerimiento ?? ''].some((v) => plain(v).includes(search))) return false
    if (f.institution && institutionKey(e) !== f.institution) return false
    if (f.classification && e.clasificacion !== f.classification) return false
    if (f.priority && normalizePriority(e.prioridad) !== f.priority) return false
    if (f.review && !e.revisarContenido) return false
    if (f.from || f.to) {
      const date = validDate(e.fechaRecepcion)
      if (!date) return false
      const p = santiagoParts(date), day = `${p.year}-${p.month}-${p.day}`
      if ((f.from && day < f.from) || (f.to && day > f.to)) return false
    }
    return true
  }).sort((a, b) => {
    if (sort === 'newest') return byDate(a, b, -1)
    if (sort === 'institution') return institutionLabel(institutionKey(a)).localeCompare(institutionLabel(institutionKey(b)), 'es') || byDate(a, b)
    if (sort === 'priority') return priorityMeta[normalizePriority(a.prioridad)].order - priorityMeta[normalizePriority(b.prioridad)].order || byDate(a, b)
    return byDate(a, b)
  })
}

/** Solo enlaces HTTPS de Gmail, dirigidos a la cuenta corporativa con solicitud de ingreso si falta sesión. */
export function safeGmailUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.host !== 'mail.google.com' || url.username || url.password) return null
    url.pathname = url.pathname.replace(/^\/mail\/u\/\d+(\/|$)/, '/mail/')
    url.searchParams.set('authuser', TDV_INBOX_GMAIL_ACCOUNT)
    const chooser = new URL('https://accounts.google.com/AccountChooser')
    chooser.searchParams.set('service', 'mail')
    chooser.searchParams.set('Email', TDV_INBOX_GMAIL_ACCOUNT)
    chooser.searchParams.set('continue', url.href)
    return chooser.href
  } catch { return null }
}

export type InboxAlert = 'critical' | 'attention' | 'pending' | 'recent' | 'clear'
export function inboxAlert(i: TdvInboxIndicators): InboxAlert {
  if (i.sinLeer === 0) return 'clear'
  if (i.criticos > 0) return 'critical'
  if (i.atencion > 0) return 'attention'
  if (i.pendientes > 0) return 'pending'
  return 'recent'
}

/** Cuenta IDs nunca vistos en la sesión y los incorpora, para no repetir avisos. */
export function registerNewIds(seen: Set<string>, emails: TdvInboxEmail[]) {
  const fresh = emails.filter((e) => !seen.has(e.id))
  fresh.forEach((e) => seen.add(e.id))
  return fresh.length
}
