import firmaAugustarImg from '@/assets/firma-augustar-353.png'
import firmaTdvImg from '@/assets/firma-tdv.png'
import firmaCngImg from '@/assets/firma-cng.jpeg'
import { refundAdminApi } from '@/services/refundAdminApi'
import {
  isBancoChile,
  usesBancoChileTemplate,
  generateBancoChilePol353PDF,
  generateGenericPol353PDF,
  generateChevroletSfPol353PDF,
  type BancoChileCertificateData,
} from '@/pages/Refunds/components/pdfGenerators/bancoChilePdfGenerator'
import {
  buildCesantiaPdf,
  buildCesantiaFormFromRefund,
} from '@/pages/Refunds/components/pdfGenerators/cesantiaPdfGenerator'
import type { RefundRequest, RefundDocument, RefundStatus } from '@/types/refund'

const API_BASE_URL = 'https://tedevuelvo-app-be.onrender.com/api/v1'

// Minimum allowed refund status (inclusive). Anything earlier is skipped.
const ALLOWED_STATUSES: RefundStatus[] = [
  'docs_received',
  'submitted',
  'approved',
  'payment_scheduled',
  'paid',
]

// Kind used to detect duplicates and uploaded by the dialog today.
export const CERTIFICATE_KIND = 'certificado-de-cobertura-desgravamen'
// Cesantía cert (Southbridge) — generated through `GenerateCesantiaCertificateDialog`.
export const CERTIFICATE_KIND_CESANTIA = 'certificado-de-cobertura-cesantia'
// Legacy kind kept around in the platform; if present we also treat it as "already exists"
const LEGACY_CERTIFICATE_KIND = 'n-desgravamen'

// ──────────────────────────────────────────────────────
// CSV row + result types
// ──────────────────────────────────────────────────────
export interface CertificadoCsvRow {
  lineNumber: number
  publicId: string
  nroOperacion: string
  saldoInsoluto: string
  fechaInicioCobertura: string
  fechaFinCobertura: string
  direccion: string
  numero: string
  depto: string
  ciudad: string
  comuna: string
  celular: string
  sexo: string
  autorizaEmail: string
  beneficiarioNombre: string
  beneficiarioRut: string
}

export type ResultStatus = 'success' | 'skipped' | 'error'

export interface CertificadoResult {
  lineNumber: number
  publicId: string
  fullName?: string
  institutionId?: string
  folio?: string
  nroOperacion: string
  saldoInsoluto: string
  status: ResultStatus
  reason: string
  pdfBlob?: Blob
  kind?: string
}

// ──────────────────────────────────────────────────────
// CSV parsing (reuses the same RFC4180-lite splitter as cartas-de-corte)
// ──────────────────────────────────────────────────────
const CSV_HEADERS = [
  'publicId',
  'nroOperacion',
  'saldoInsoluto',
  'fechaInicioCobertura',
  'fechaFinCobertura',
  'direccion',
  'numero',
  'depto',
  'ciudad',
  'comuna',
  'celular',
  'sexo',
  'autorizaEmail',
  'beneficiarioNombre',
  'beneficiarioRut',
] as const
const REQUIRED_HEADERS = ['publicId'] as const

function detectDelimiter(line: string): string {
  const candidates = [',', ';', '\t', '|']
  let best = ','
  let bestCount = -1
  for (const c of candidates) {
    const n = line.split(c).length
    if (n > bestCount) {
      best = c
      bestCount = n
    }
  }
  return best
}

function splitCsvLine(line: string, delim: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'; i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cur += ch
      }
    } else {
      if (ch === '"') inQuotes = true
      else if (ch === delim) { out.push(cur); cur = '' }
      else cur += ch
    }
  }
  out.push(cur)
  return out.map(s => s.trim())
}

export function parseCsv(text: string): { rows: CertificadoCsvRow[]; error?: string } {
  const cleaned = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = cleaned.split('\n').filter(l => l.trim().length > 0)
  if (lines.length === 0) return { rows: [], error: 'El archivo está vacío.' }

  const delim = detectDelimiter(lines[0])
  const headers = splitCsvLine(lines[0], delim).map(h => h.replace(/^"|"$/g, ''))

  const missing = REQUIRED_HEADERS.filter(h => !headers.includes(h))
  if (missing.length > 0) {
    return {
      rows: [],
      error: `Faltan columnas obligatorias en el header: ${missing.join(', ')}. Header esperado: ${REQUIRED_HEADERS.join(',')}`,
    }
  }

  const idx: Record<string, number> = {}
  CSV_HEADERS.forEach(h => { idx[h] = headers.indexOf(h) })

  const rows: CertificadoCsvRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i], delim)
    const pick = (h: string) => (cols[idx[h]] || '').trim()
    rows.push({
      lineNumber: i + 1,
      publicId: pick('publicId'),
      nroOperacion: pick('nroOperacion'),
      saldoInsoluto: pick('saldoInsoluto'),
      fechaInicioCobertura: pick('fechaInicioCobertura'),
      fechaFinCobertura: pick('fechaFinCobertura'),
      direccion: pick('direccion'),
      numero: pick('numero'),
      depto: pick('depto'),
      ciudad: pick('ciudad'),
      comuna: pick('comuna'),
      celular: pick('celular'),
      sexo: pick('sexo'),
      autorizaEmail: pick('autorizaEmail'),
      beneficiarioNombre: pick('beneficiarioNombre'),
      beneficiarioRut: pick('beneficiarioRut'),
    })
  }
  return { rows }
}

export function buildExampleCsv(): string {
  const header = CSV_HEADERS.join(',')
  const examples = [
    '"abc-1234-5678","","5000000","","","Av. Providencia","1234","301","Santiago","Providencia","+56 9 1234 5678","M","SI","Banco de Chile","97.004.000-5"',
    '"def-2345-6789","CRD-77777","8000000","09/06/2026","09/04/2028","Los Alerces","456","","Concepción","Concepción","+56 9 8765 4321","F","SI","",""',
  ]
  return [header, ...examples].join('\n') + '\n'
}

// ──────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────

export function resolveCertificateSex(refund: RefundRequest, fromCsv: string): 'M' | 'F' | '' {
  const normalize = (value: unknown): 'M' | 'F' | '' => {
    if (typeof value !== 'string') return ''
    const sex = value.trim().toUpperCase()
    if (sex === 'M' || sex === 'VAR' || sex === 'MASCULINO') return 'M'
    if (sex === 'F' || sex === 'MUJ' || sex === 'FEMENINO') return 'F'
    return ''
  }
  return normalize(refund.sexo) || normalize(refund.calculationSnapshot?.sexo) || normalize(fromCsv)
}

// Robust dd/mm/yyyy formatter accepting ISO (YYYY-MM-DD) or dd/mm/yyyy input.
function normalizeDate(input: string | undefined): string {
  if (!input) return ''
  const s = input.trim()
  if (!s) return ''
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)
  if (dmy) {
    const dd = dmy[1].padStart(2, '0')
    const mm = dmy[2].padStart(2, '0')
    const yy = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3]
    return `${dd}/${mm}/${yy}`
  }
  return s
}

// Compute coverage dates from the moment refund transitioned to 'submitted' (Ingresada).
function getCoverageDatesFromSubmitted(refund: RefundRequest): { fechaInicio: string; fechaFin: string } {
  const history = refund.statusHistory || []
  const submittedEntry = [...history].reverse().find((h) => h.to === 'submitted')
  if (!submittedEntry?.at) return { fechaInicio: '', fechaFin: '' }
  const start = new Date(submittedEntry.at)
  if (isNaN(start.getTime())) return { fechaInicio: '', fechaFin: '' }
  const remaining =
    refund.calculationSnapshot?.confirmedRemainingInstallments ||
    refund.calculationSnapshot?.remainingInstallments ||
    0
  const fmt = (d: Date) => {
    const dd = String(d.getDate()).padStart(2, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    return `${dd}/${mm}/${d.getFullYear()}`
  }
  const fechaInicio = fmt(start)
  let fechaFin = ''
  if (typeof remaining === 'number' && remaining > 0) {
    const end = new Date(start)
    end.setMonth(end.getMonth() + remaining)
    fechaFin = fmt(end)
  }
  return { fechaInicio, fechaFin }
}

function resolveSaldoInsoluto(refund: RefundRequest, fromCsv: string): number {
  if (fromCsv) {
    const n = parseFloat(fromCsv.replace(/\./g, '').replace(',', '.'))
    if (!isNaN(n) && n > 0) return n
  }
  const snap = refund.calculationSnapshot || {}
  return (
    snap.confirmedAverageInsuredBalance ||
    snap.averageInsuredBalance ||
    snap.remainingBalance ||
    refund.estimatedAmountCLP ||
    0
  )
}

// Chilean RUT validation (mirrors the dialog).
const rutRegex = /^(\d{7,8}-[\dkK]|\d{1,2}\.\d{3}\.\d{3}-[\dkK])$/i
function validateRutDigit(rut: string): boolean {
  const clean = rut.replace(/\./g, '').replace(/-/g, '')
  if (clean.length < 2) return false
  const num = clean.slice(0, -1)
  const dv = clean.slice(-1).toUpperCase()
  if (!/^\d+$/.test(num)) return false
  let sum = 0, mult = 2
  for (let i = num.length - 1; i >= 0; i--) {
    sum += parseInt(num[i]) * mult
    mult = mult === 7 ? 2 : mult + 1
  }
  const rem = sum % 11
  const calc = rem === 0 ? '0' : rem === 1 ? 'K' : String(11 - rem)
  return dv === calc
}
function validateRut(rut: string): boolean {
  if (!rut) return false
  if (!rutRegex.test(rut)) return false
  return validateRutDigit(rut)
}

// ──────────────────────────────────────────────────────
// Insurance-type detection (same logic as Refunds/Detail.tsx)
// ──────────────────────────────────────────────────────
function getInsuranceType(refund: RefundRequest): 'desgravamen' | 'cesantia' | 'ambos' | null {
  const snap: any = refund.calculationSnapshot || {}
  const raw = (snap.tipoSeguro || snap.insuranceToEvaluate || '').toLowerCase()
  if (!raw) return null
  if (raw === 'desgravamen' || raw === 'cesantia' || raw === 'ambos') return raw as any
  if (raw.includes('ambos') || raw.includes('both') || (raw.includes('desgrav') && raw.includes('cesant'))) return 'ambos'
  if (raw.includes('desgrav')) return 'desgravamen'
  if (raw.includes('cesant')) return 'cesantia'
  return null
}

// ──────────────────────────────────────────────────────
// API helpers
// ──────────────────────────────────────────────────────
async function uploadCertificateToFolder(
  docsPublicId: string,
  filePublicId: string,
  pdfBlob: Blob,
  folio: string,
  kind: string = CERTIFICATE_KIND,
  fileNamePrefix: string = 'certificado-cobertura',
): Promise<void> {
  const { authService } = await import('@/services/authService')
  const token = authService.getAccessToken()
  const formData = new FormData()
  const folioSuffix = folio ? `-folio-${folio}` : ''
  const timestamp = Date.now()
  formData.append('file', pdfBlob, `${fileNamePrefix}-${filePublicId}${folioSuffix}-${timestamp}.pdf`)
  formData.append('kind', kind)

  const response = await fetch(`${API_BASE_URL}/refund-requests/${docsPublicId}/upload-file`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || 'Error al subir certificado')
  }
}

// ──────────────────────────────────────────────────────
// Firma loading (singletons cached per session)
// ──────────────────────────────────────────────────────
let firmasPromise: Promise<{ augustar: string; tdv: string; cng: string }> | null = null

function loadImageAsBase64(src: string, mime: 'image/jpeg' | 'image/png' = 'image/jpeg'): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx?.drawImage(img, 0, 0)
      resolve(canvas.toDataURL(mime))
    }
    img.onerror = reject
    img.src = src
  })
}

export function preloadFirmas(): Promise<{ augustar: string; tdv: string; cng: string }> {
  if (!firmasPromise) {
    firmasPromise = Promise.all([
      loadImageAsBase64(firmaAugustarImg, 'image/png').catch(() => ''),
      loadImageAsBase64(firmaTdvImg, 'image/png').catch(() => ''),
      loadImageAsBase64(firmaCngImg, 'image/jpeg').catch(() => ''),
    ]).then(([augustar, tdv, cng]) => ({ augustar, tdv, cng }))
  }
  return firmasPromise
}

// ──────────────────────────────────────────────────────
// Main pipeline
// ──────────────────────────────────────────────────────
export async function processSingleRow(row: CertificadoCsvRow): Promise<CertificadoResult> {
  const base = {
    lineNumber: row.lineNumber,
    publicId: row.publicId,
    nroOperacion: row.nroOperacion,
    saldoInsoluto: row.saldoInsoluto,
    kind: CERTIFICATE_KIND,
  }

  // 1. CSV-level required fields
  if (!row.publicId) {
    return { ...base, status: 'skipped', reason: 'Falta publicId' }
  }

  // 2. Fetch refund
  let refund: RefundRequest
  try {
    refund = await refundAdminApi.getById(row.publicId)
  } catch {
    return { ...base, status: 'skipped', reason: 'Solicitud no encontrada' }
  }

  // The individual certificate also maps the stored nroCredito to Nº Operación.
  // Keep CSV overrides, but never replace a stored value with an empty CSV cell.
  const storedOperation = refund.calculationSnapshot?.nroCredito
  const nroOperacion = row.nroOperacion.trim() || (
    typeof storedOperation === 'string' || typeof storedOperation === 'number'
      ? String(storedOperation).trim()
      : ''
  )
  const enriched = {
    ...base,
    nroOperacion,
    fullName: refund.fullName,
    institutionId: refund.institutionId,
  }
  if (!nroOperacion) {
    return { ...enriched, status: 'skipped', reason: 'Número de operación no disponible en la solicitud ni en el CSV' }
  }
  const sexoNorm = resolveCertificateSex(refund, row.sexo)
  if (!sexoNorm) {
    return {
      ...enriched,
      status: 'skipped',
      reason: 'Esta solicitud requiere el dato sexo para generar el certificado. Regístralo en la solicitud o informa M o F en la columna sexo del CSV.',
    }
  }

  // 3. Minimum status check
  if (!ALLOWED_STATUSES.includes(refund.status)) {
    return {
      ...enriched,
      status: 'skipped',
      reason: `Estado de la solicitud (${refund.status}) es anterior a "Ingresada"`,
    }
  }

  // 4. Signed mandate check: derivado de los campos de firma de listV2/search.
  const r4: any = refund
  const isSigned4 =
    r4.signatureStatus === 'signed' ||
    !!r4.signedPdfUrl ||
    !!r4.signaturePdfKey ||
    !!r4.signedPdfS3Key ||
    !!r4.hasSignedPdf
  if (!isSigned4) {
    return { ...enriched, status: 'skipped', reason: 'Mandato no firmado' }
  }

  // 5. Existing certificate check (use sibling folder if cloned)
  const docsPublicId =
    (refund as any).cloned && (refund as any).siblingId
      ? (refund as any).siblingId
      : refund.publicId
  let docs: RefundDocument[] = []
  try {
    docs = await refundAdminApi.listDocs(docsPublicId)
  } catch {
    docs = []
  }

  // Determinar tipo de seguro: cesantía pura usa el formato Southbridge,
  // todo lo demás (desgravamen / ambos) usa el formato Pol353.
  const insuranceType = getInsuranceType(refund)
  const isPureCesantia = insuranceType === 'cesantia'
  const targetKind = isPureCesantia ? CERTIFICATE_KIND_CESANTIA : CERTIFICATE_KIND

  const existing = docs.find((d: any) =>
    isPureCesantia
      ? d.kind === CERTIFICATE_KIND_CESANTIA
      : d.kind === CERTIFICATE_KIND || d.kind === LEGACY_CERTIFICATE_KIND,
  )
  if (existing) {
    return {
      ...enriched,
      kind: targetKind,
      status: 'skipped',
      reason: `Ya existe un certificado de cobertura cargado (kind="${(existing as any).kind}"). Elimínalo antes de reprocesar.`,
    }
  }

  // 6. Snapshot must have remaining installments for prima única
  const snap = refund.calculationSnapshot || {}
  const remaining = snap.confirmedRemainingInstallments || snap.remainingInstallments
  if (!remaining || remaining <= 0) {
    return {
      ...enriched,
      status: 'skipped',
      reason: 'Snapshot sin cuotas pendientes — no se puede calcular la prima única',
    }
  }
  const saldoInsolutoNum = resolveSaldoInsoluto(refund, row.saldoInsoluto)
  if (saldoInsolutoNum <= 0) {
    return {
      ...enriched,
      status: 'skipped',
      reason: 'Saldo insoluto no disponible en el snapshot ni en el CSV',
    }
  }

  // 7. Banco de Chile / Chevrolet SF require beneficiary
  const isBC = isBancoChile(refund.institutionId)
  const usesChileTpl = usesBancoChileTemplate(refund.institutionId)
  // For Banco de Chile the generator forces a fixed beneficiary internally, so the
  // CSV columns are only mandatory for Chevrolet SF. We still validate the RUT when
  // provided.
  // Cesantía no usa beneficiario del CSV (el cert lo deja como "[ENTIDAD FINANCIERA]").
  if (!isPureCesantia && usesChileTpl && !isBC) {
    if (!row.beneficiarioNombre || !row.beneficiarioRut) {
      return {
        ...enriched,
        status: 'skipped',
        reason: 'Para Chevrolet SF se requieren beneficiarioNombre y beneficiarioRut',
      }
    }
  }
  if (!isPureCesantia && row.beneficiarioRut && !validateRut(row.beneficiarioRut)) {
    return {
      ...enriched,
      status: 'skipped',
      reason: `RUT del beneficiario inválido: ${row.beneficiarioRut}`,
    }
  }

  // 8. Assign folio if missing
  let folio = ''
  try {
    const folioRes = await refundAdminApi.assignFolio(row.publicId, false)
    folio = folioRes?.nroFolio || ''
  } catch (err: any) {
    return {
      ...enriched,
      status: 'error',
      reason: `Error al asignar folio: ${err?.message || 'desconocido'}`,
    }
  }
  if (!folio) {
    return { ...enriched, status: 'error', reason: 'No se obtuvo número de folio' }
  }

  // 9. Keep local snapshot in sync for the PDF call.
  // The individual certificate flow does not persist this before upload, and the
  // backend PATCH /admin/:publicId/update can return 404 even when detail/folio
  // endpoints find the same publicId. The batch must not fail on that non-critical call.
  const snapPatch: Record<string, any> = { nroCredito: nroOperacion }
  if (row.saldoInsoluto) snapPatch.csvSaldoInsoluto = saldoInsolutoNum
  refund.calculationSnapshot = { ...(refund.calculationSnapshot || {}), ...snapPatch }

  // 10. Build formData for the PDF generator
  const fallbackDates = getCoverageDatesFromSubmitted(refund)
  const autorizaNorm = row.autorizaEmail.toUpperCase() === 'NO' ? 'NO' : 'SI'

  const formData: BancoChileCertificateData = {
    folio,
    direccion: row.direccion,
    numero: row.numero,
    depto: row.depto,
    ciudad: row.ciudad,
    comuna: row.comuna,
    celular: row.celular || refund.phone || '',
    sexo: sexoNorm,
    autorizaEmail: autorizaNorm,
    nroOperacion,
    fechaInicioCredito: normalizeDate(row.fechaInicioCobertura) || fallbackDates.fechaInicio,
    fechaFinCredito: normalizeDate(row.fechaFinCobertura) || fallbackDates.fechaFin,
    saldoInsoluto: String(saldoInsolutoNum),
    beneficiarioNombre: row.beneficiarioNombre || refund.fullName || '',
    beneficiarioRut: row.beneficiarioRut || refund.rut || '',
  }

  // 11. Generate PDF
  let pdfBlob: Blob
  try {
    if (isPureCesantia) {
      // Cesantía pura: usar el mismo generador que el flujo individual
      // (Southbridge, Póliza 0020123902). Autocompletamos lo que está en el
      // snapshot; el resto (estado civil, región, ejecutivo) queda en blanco.
      const cesantiaForm = buildCesantiaFormFromRefund(refund, folio, {
        nroOperacion,
        montoCredito: String(saldoInsolutoNum),
      })
      const { blob } = await buildCesantiaPdf(refund, cesantiaForm)
      pdfBlob = blob
    } else {
      const { augustar, tdv, cng } = await preloadFirmas()
      if (isBC) {
        pdfBlob = await generateBancoChilePol353PDF(refund, formData, augustar, tdv, cng)
      } else if (usesChileTpl) {
        pdfBlob = await generateChevroletSfPol353PDF(refund, formData, augustar, tdv, cng)
      } else {
        pdfBlob = await generateGenericPol353PDF(refund, formData, augustar, tdv, cng)
      }
    }
  } catch (err: any) {
    return {
      ...enriched,
      folio,
      status: 'error',
      reason: `Error generando el PDF: ${err?.message || 'error desconocido'}`,
    }
  }

  // 12. Upload to client folder
  try {
    await uploadCertificateToFolder(
      docsPublicId,
      refund.publicId,
      pdfBlob,
      folio,
      targetKind,
      isPureCesantia ? 'certificado-cesantia' : 'certificado-cobertura',
    )
  } catch (err: any) {
    return {
      ...enriched,
      folio,
      status: 'error',
      reason: `Error subiendo el PDF: ${err?.message || 'error desconocido'}`,
      pdfBlob,
      kind: targetKind,
    }
  }

  return {
    ...enriched,
    folio,
    status: 'success',
    reason: `Certificado ${isPureCesantia ? 'CESANTÍA' : 'DESGRAVAMEN'} generado y subido (folio ${folio})`,
    pdfBlob,
    kind: targetKind,
  }
}

// ──────────────────────────────────────────────────────
// Summary CSV
// ──────────────────────────────────────────────────────
export function buildSummaryCsv(results: CertificadoResult[]): string {
  const header = [
    'linea', 'publicId', 'cliente', 'institucion', 'folio',
    'nroOperacion', 'saldoInsoluto', 'kind', 'estado', 'motivo',
  ].join(',')
  const esc = (v: any) => {
    const s = String(v ?? '')
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"'
    }
    return s
  }
  const statusLabel = (s: ResultStatus) =>
    s === 'success' ? 'PROCESADO' : s === 'skipped' ? 'OMITIDO' : 'ERROR'
  const lines = results.map(r => [
    r.lineNumber,
    r.publicId,
    r.fullName || '',
    r.institutionId || '',
    r.folio || '',
    r.nroOperacion,
    r.saldoInsoluto,
    r.kind || '',
    statusLabel(r.status),
    r.reason,
  ].map(esc).join(','))
  return [header, ...lines].join('\n') + '\n'
}