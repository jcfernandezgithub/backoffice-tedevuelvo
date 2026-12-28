import type { RefundRequest } from '@/types/refund'

export type CertificateKind = 'desgravamen' | 'cesantia'
export interface CoverageDates { fechaInicio: string; fechaFin: string }

const normalize = (value: string | undefined | null) =>
  (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')

const BCI = new Set(['bci', 'banco bci', 'banco de credito e inversiones'])
const COOPEUCH = new Set(['coopeuch'])

/**
 * Excepción de vigencia: BCI (desgravamen y cesantía) y Coopeuch (solo cesantía)
 * inician la cobertura al pasar a Documentos recibidos. Lider BCI y las cooperativas
 * homologadas a Coopeuch son instituciones distintas y conservan la regla general.
 */
export function usesDocsReceivedCoverageStart(institutionId: string | undefined | null, kind: CertificateKind): boolean {
  const key = normalize(institutionId)
  if (BCI.has(key)) return true
  return kind === 'cesantia' && COOPEUCH.has(key)
}

const fmt = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`

/**
 * Inicio = transición más reciente al estado que corresponde (Ingresada por regla general,
 * Documentos recibidos en las excepciones); término = inicio + cuotas restantes.
 * Devuelve cadenas vacías si la solicitud nunca pasó por ese estado.
 */
export function getCertificateCoverageDates(refund: RefundRequest, kind: CertificateKind): CoverageDates {
  const startStatus = usesDocsReceivedCoverageStart(refund.institutionId, kind) ? 'docs_received' : 'submitted'
  const entry = [...(refund.statusHistory || [])].reverse().find((h: any) => String(h?.to || '').toLowerCase() === startStatus)
  if (!entry?.at) return { fechaInicio: '', fechaFin: '' }
  const start = new Date(entry.at)
  if (isNaN(start.getTime())) return { fechaInicio: '', fechaFin: '' }

  const remaining =
    refund.calculationSnapshot?.confirmedRemainingInstallments ||
    refund.calculationSnapshot?.remainingInstallments ||
    0
  let fechaFin = ''
  if (typeof remaining === 'number' && remaining > 0) {
    const end = new Date(start)
    end.setMonth(end.getMonth() + remaining)
    fechaFin = fmt(end)
  }
  return { fechaInicio: fmt(start), fechaFin }
}
