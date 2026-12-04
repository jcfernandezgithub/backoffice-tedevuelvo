// Validación de pagos contra la nómina del banco (PDF Scotiabank "Detalle nómina").
// Reglas puras: sin dependencias del navegador para poder probarlas.

export interface PdfTextItem { x: number; y: number; str: string }

export interface BankPayrollRecord {
  index: number
  nombre: string
  rut: string
  banco: string
  cuenta: string
  estado: string
  referencia: string
  detalle: string
  monto: number
}

export interface BankPayroll {
  nombreNomina: string
  fechaPago: string
  empresa: string
  convenio: string
  estadoNomina: string
  totalRegistros?: number
  records: BankPayrollRecord[]
}

export type BankCheckStatus = 'paid' | 'rejected' | 'amount_mismatch' | 'not_in_payroll'

export interface BankCheck {
  status: BankCheckStatus
  label: string
  reason: string
  record?: BankPayrollRecord
}

const RUT_RE = /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/
const AMOUNT_RE = /^\$\s?[\d.]+$/
const COLUMNS = ['NOMBRE', 'RUT', 'MEDIO DE', 'BANCO', 'CUENTA N°', 'ESTADO', 'REFERENCIA', 'DETALLE', 'MONTO'] as const
type Col = 'nombre' | 'rut' | 'medio' | 'banco' | 'cuenta' | 'estado' | 'referencia' | 'detalle' | 'monto'
const COL_KEYS: Col[] = ['nombre', 'rut', 'medio', 'banco', 'cuenta', 'estado', 'referencia', 'detalle', 'monto']

export function normalizeRutKey(rut: string): string {
  return (rut || '').replace(/[.\s-]/g, '').toUpperCase()
}

export function parseClpAmount(s: string): number {
  const n = Number((s || '').replace(/[^\d]/g, ''))
  return Number.isFinite(n) ? n : 0
}

function normalizeText(s: string) {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}

/** Un pago es exitoso solo cuando la columna REFERENCIA dice exactamente "Pagado". */
export function isSuccessfulReference(referencia: string): boolean {
  return normalizeText(referencia) === 'pagado'
}

function groupRows(items: PdfTextItem[]): PdfTextItem[][] {
  const rows = new Map<number, PdfTextItem[]>()
  for (const it of items) {
    if (!it.str?.trim()) continue
    const y = Math.round(it.y)
    const key = [...rows.keys()].find(k => Math.abs(k - y) <= 2) ?? y
    if (!rows.has(key)) rows.set(key, [])
    rows.get(key)!.push(it)
  }
  return [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a.x - b.x))
}

function headerValue(rows: PdfTextItem[][], label: string): string {
  for (let i = 0; i < rows.length - 1; i++) {
    const lab = rows[i].find(it => normalizeText(it.str) === normalizeText(label))
    if (lab) {
      const val = rows[i + 1].find(it => Math.abs(it.x - lab.x) <= 4)
      return val?.str.trim() || ''
    }
  }
  return ''
}

export function parseBankPayroll(pages: PdfTextItem[][]): BankPayroll {
  const records: BankPayrollRecord[] = []
  const firstRows = groupRows(pages[0] || [])
  let totalRegistros: number | undefined

  for (const items of pages) {
    const rows = groupRows(items)
    const headerIdx = rows.findIndex(r => r.some(it => it.str.trim() === 'RUT') && r.some(it => it.str.trim() === 'REFERENCIA'))
    for (const r of rows) {
      const m = r.map(i => i.str).join(' ').match(/Total de registros:\s*(\d+)/i)
      if (m) totalRegistros = Number(m[1])
    }
    if (headerIdx < 0) continue
    const header = rows[headerIdx]
    const colX: { key: Col; x: number }[] = []
    COLUMNS.forEach((name, i) => {
      const h = header.find(it => it.str.trim() === name)
      if (h) colX.push({ key: COL_KEYS[i], x: h.x })
    })
    colX.sort((a, b) => a.x - b.x)
    const colOf = (it: PdfTextItem): Col => {
      if (AMOUNT_RE.test(it.str.trim())) return 'monto'
      let col: Col = colX[0]?.key ?? 'nombre'
      for (const c of colX) if (it.x + 8 >= c.x) col = c.key
      return col
    }

    let current: Record<Col, string[]> | null = null
    const flush = () => {
      if (!current) return
      const j = (k: Col) => current![k].join(' ').replace(/\s+/g, ' ').trim()
      records.push({
        index: records.length + 1,
        nombre: j('nombre'), rut: j('rut'), banco: j('banco'), cuenta: j('cuenta'),
        estado: j('estado'), referencia: j('referencia'), detalle: j('detalle'),
        monto: parseClpAmount(j('monto')),
      })
      current = null
    }
    for (const row of rows.slice(headerIdx + 1)) {
      if (row.some(it => /^Página \d+ de \d+$/i.test(it.str.trim()))) continue
      if (row.some(it => it.str.trim() === 'Total')) { flush(); break } // pie con el total de la nómina
      if (row.every(it => it.str.trim() === 'PAGO')) continue // segunda línea de "MEDIO DE PAGO"
      const startsRecord = row.some(it => RUT_RE.test(it.str.trim()) && colOf(it) === 'rut')
      if (startsRecord) {
        flush()
        current = { nombre: [], rut: [], medio: [], banco: [], cuenta: [], estado: [], referencia: [], detalle: [], monto: [] }
      }
      if (!current) continue
      for (const it of row) current[colOf(it)].push(it.str.trim())
    }
    flush()
  }

  return {
    nombreNomina: headerValue(firstRows, 'Nombre nómina'),
    fechaPago: headerValue(firstRows, 'Fecha de pago'),
    empresa: headerValue(firstRows, 'Empresa'),
    convenio: headerValue(firstRows, 'Convenio'),
    estadoNomina: headerValue(firstRows, 'Estado'),
    totalRegistros,
    records,
  }
}

/**
 * Cruza filas del carga_tdv con la nómina por RUT + monto exacto.
 * Cada registro de la nómina se usa una sola vez (un RUT puede tener varios pagos).
 */
export function matchAgainstPayroll<T extends { lineNumber: number; rut: string; monto: number }>(
  rows: T[],
  payroll: BankPayroll,
): { checks: Map<number, BankCheck>; unmatched: BankPayrollRecord[] } {
  const used = new Set<number>()
  const checks = new Map<number, BankCheck>()
  const pick = (rut: string, monto: number, pred: (r: BankPayrollRecord) => boolean) =>
    payroll.records.find(r => !used.has(r.index) && normalizeRutKey(r.rut) === rut && r.monto === monto && pred(r))

  for (const row of rows) {
    const rut = normalizeRutKey(row.rut)
    const monto = Math.round(row.monto || 0)
    // Preferir un registro pagado; si no existe, uno rechazado con el mismo RUT y monto.
    const rec = pick(rut, monto, r => isSuccessfulReference(r.referencia)) ?? pick(rut, monto, () => true)
    if (rec) {
      used.add(rec.index)
      if (isSuccessfulReference(rec.referencia)) {
        checks.set(row.lineNumber, { status: 'paid', label: 'Pagado en banco', reason: 'La nómina confirma el pago.', record: rec })
      } else {
        const motivo = [rec.referencia, rec.detalle].filter(Boolean).join(' · ') || 'Sin referencia'
        checks.set(row.lineNumber, { status: 'rejected', label: 'Rechazado por el banco', reason: `El banco informa: ${motivo}.`, record: rec })
      }
      continue
    }
    const sameRut = payroll.records.find(r => !used.has(r.index) && normalizeRutKey(r.rut) === rut)
    if (rut && sameRut) {
      checks.set(row.lineNumber, {
        status: 'amount_mismatch', label: 'Monto distinto',
        reason: `El RUT está en la nómina, pero con otro monto (${sameRut.monto.toLocaleString('es-CL')}).`,
        record: sameRut,
      })
    } else {
      checks.set(row.lineNumber, { status: 'not_in_payroll', label: 'No está en la nómina', reason: 'No se encontró este RUT y monto en la nómina del banco.' })
    }
  }
  const unmatched = payroll.records.filter(r => !used.has(r.index))
  return { checks, unmatched }
}
