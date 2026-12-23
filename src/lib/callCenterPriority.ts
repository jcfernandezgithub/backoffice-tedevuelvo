/** Contrato cc-priority-v1: el servidor calcula y ordena; aquí solo se presenta. */
export type PriorityLevel = 'HIGH' | 'MEDIUM' | 'LOW'
export type MissingPriorityData = 'PENDING_DOCUMENTS' | 'INSTITUTION' | 'AMOUNT' | 'AGE'

export interface PriorityComponent { known: boolean; score: number; weight: number; points: number }
export interface ConversionComponent extends PriorityComponent { conversionRate: number | null; sampleSize: number | null }
export interface CommercialPriority {
  score: number
  level: PriorityLevel
  rank: number
  formulaVersion: string
  missingData: MissingPriorityData[]
  components: {
    pendingDocuments: PriorityComponent & { requiredCount: number | null; pendingCount: number | null; pendingKinds: string[] }
    institution: ConversionComponent
    amount: PriorityComponent & { estimatedAmountCLP: number | null; percentile: number | null }
    age: ConversionComponent & { age: number | null; ageBand: string | null }
  }
}
export interface PriorityMeta {
  formulaVersion: string
  weights: { pendingDocuments: number; institution: number; amount: number; age: number }
  levels: { highFrom: number; mediumFrom: number }
  levelCounts: Record<PriorityLevel, number>
  metricsSnapshotId: string | null
  historicalMetricsRedacted: boolean
  conversion: {
    cohortFrom: string | null
    cohortTo: string | null
    maturityDays: number
    smoothingK: number
    globalRate: number | null
    globalSampleSize: number | null
    calculatedAt: string | null
  }
}

export const PRIORITY_LEVELS: PriorityLevel[] = ['HIGH', 'MEDIUM', 'LOW']
const LEVEL_LABELS: Record<PriorityLevel, string> = { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baja' }
export const priorityLevelLabel = (level?: string | null) => LEVEL_LABELS[level as PriorityLevel] ?? 'Sin nivel'

const decimals = (value: number, max: number) => value.toLocaleString('es-CL', { maximumFractionDigits: max })
/** 72 → "72/100". Nunca porcentaje: es un puntaje, no una probabilidad. */
export const formatPriorityScore = (score: number) => `${decimals(score, 0)}/100`
/** 0.35 → "35 %" */
export const formatWeight = (weight: number) => `${decimals(weight * 100, 1)} %`
export const formatPoints = (points: number) => decimals(points, 2)
const formatRate = (rate: number) => `${decimals(rate * 100, 1)} %`

export const NEUTRAL_TEXT = 'Sin datos suficientes · valor neutral'

export interface PriorityBreakdownRow {
  key: keyof CommercialPriority['components']
  label: string
  weight: string
  points: string
  /** Fracción 0..1 de los puntos máximos del componente (peso × 100). */
  fill: number
  known: boolean
  details: string[]
}

/**
 * Explica los cuatro componentes sin inferir nada: un dato null no se muestra,
 * un componente desconocido nunca se presenta como cero pendientes ni como completo,
 * y las métricas históricas se ocultan cuando el servidor las reserva.
 */
export function priorityBreakdown(priority: CommercialPriority, historicalMetricsRedacted: boolean): PriorityBreakdownRow[] {
  const c = priority.components
  const conversion = (part: ConversionComponent) => {
    if (historicalMetricsRedacted || part.conversionRate == null) return []
    const sample = part.sampleSize == null ? '' : ` · ${part.sampleSize.toLocaleString('es-CL')} casos`
    return [`Conversión histórica: ${formatRate(part.conversionRate)}${sample}`]
  }
  const row = (key: PriorityBreakdownRow['key'], label: string, known: string[], unknown = NEUTRAL_TEXT, extra: string[] = []): PriorityBreakdownRow => {
    const part = c[key]
    const max = part.weight * 100
    return {
      key, label,
      weight: formatWeight(part.weight),
      points: formatPoints(part.points),
      fill: max > 0 ? Math.min(1, Math.max(0, part.points / max)) : 0,
      known: part.known,
      details: part.known ? known : [unknown, ...extra],
    }
  }
  const docs = c.pendingDocuments
  const docDetails = docs.pendingCount == null || docs.requiredCount == null ? [] : [
    `${docs.pendingCount} de ${docs.requiredCount} documentos obligatorios pendientes`,
    ...(docs.pendingKinds?.length ? [`Faltan: ${docs.pendingKinds.map(k => k.replace(/[-_]/g, ' ')).join(', ')}`] : []),
  ]
  const amountDetails = [
    ...(c.amount.estimatedAmountCLP == null ? [] : [`Monto estimado: $${c.amount.estimatedAmountCLP.toLocaleString('es-CL')}`]),
    ...(c.amount.percentile == null ? [] : [`Percentil del monto: ${decimals(c.amount.percentile * 100, 0)}`]),
  ]
  const ageText = c.age.age == null ? [] : [`${c.age.age} años${c.age.ageBand ? ` · tramo ${c.age.ageBand}` : ''}`]
  return [
    row('pendingDocuments', 'Documentos pendientes', docDetails, 'Requisitos documentales no disponibles · valor neutral'),
    row('institution', 'Conversión de la institución', conversion(c.institution)),
    row('amount', 'Monto estimado', amountDetails),
    row('age', 'Conversión por edad', [...ageText, ...conversion(c.age)], NEUTRAL_TEXT, ageText),
  ]
}

/** Avisos de la lista: nunca dan a entender que la documentación está completa. */
export function priorityNotices(meta: PriorityMeta | undefined, items: Array<{ priority?: CommercialPriority }>): string[] {
  if (!meta) return []
  const notices: string[] = []
  if (meta.metricsSnapshotId == null) notices.push('Métricas históricas no disponibles; se usan valores neutrales donde corresponde.')
  if (items.some(i => i.priority?.missingData?.includes('PENDING_DOCUMENTS'))) notices.push('Los requisitos documentales aún no están definidos: ese componente usa un valor neutral y no indica que la documentación esté completa.')
  return notices
}
