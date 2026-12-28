/** Contrato aditivo v1/v2: el servidor calcula y ordena; aquí solo se presenta. */
export const DOCUMENT_PRIORITY_CACHE_VERSION = 'cc-priority-v2'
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
  /** Puntos máximos que puede aportar el componente (peso × 100). */
  maxPoints: string
  /** Regla del componente en lenguaje simple. */
  criterion: string
  /** Lectura del aporte según los puntos que entregó el servidor; neutral si falta el dato. */
  impact: PriorityImpact
}

export type PriorityImpact = 'high' | 'medium' | 'low' | 'neutral'
const IMPACT_LABELS: Record<PriorityImpact, string> = { high: 'Suma mucho', medium: 'Aporte medio', low: 'Suma poco', neutral: 'Sin dato' }
export const priorityImpactLabel = (impact: PriorityImpact) => IMPACT_LABELS[impact]
/** Solo describe la fracción de puntos obtenida; no recalcula el puntaje. */
export const priorityImpact = (fill: number, known: boolean): PriorityImpact => !known ? 'neutral' : fill >= 2 / 3 ? 'high' : fill >= 1 / 3 ? 'medium' : 'low'

export const PRIORITY_CRITERIA: Record<keyof CommercialPriority['components'], { label: string; criterion: string }> = {
  pendingDocuments: { label: 'Documentos del cliente', criterion: 'Mientras menos documentos del cliente falten, más puntos. La carta de corte y otros documentos internos no participan.' },
  institution: { label: 'Conversión de la institución', criterion: 'Suma más si en esta institución históricamente más solicitudes llegan a pago.' },
  amount: { label: 'Monto estimado', criterion: 'A mayor monto estimado de devolución, más puntos.' },
  age: { label: 'Conversión por edad', criterion: 'Suma más si el tramo de edad del cliente históricamente llega más a pago.' },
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
  const row = (key: PriorityBreakdownRow['key'], known: string[], unknown = NEUTRAL_TEXT, extra: string[] = []): PriorityBreakdownRow => {
    const part = c[key]
    const max = part.weight * 100
    const fill = max > 0 ? Math.min(1, Math.max(0, part.points / max)) : 0
    return {
      key,
      label: PRIORITY_CRITERIA[key].label,
      criterion: PRIORITY_CRITERIA[key].criterion,
      weight: formatWeight(part.weight),
      points: formatPoints(part.points),
      maxPoints: formatPoints(max),
      fill,
      impact: priorityImpact(fill, part.known),
      known: part.known,
      details: part.known ? known : [unknown, ...extra],
    }
  }
  const docs = c.pendingDocuments
  const docDetails = docs.pendingCount == null || docs.requiredCount == null ? [] : [
    `${docs.pendingCount} de ${docs.requiredCount} documentos del cliente pendientes`,
    ...(docs.pendingCount === 0 ? ['Documentación del cliente completa'] : []),
    ...(docs.pendingKinds?.length ? [`Faltan: ${docs.pendingKinds.map(clientDocumentLabel).join(', ')}`] : []),
  ]
  const amountDetails = [
    ...(c.amount.estimatedAmountCLP == null ? [] : [`Monto estimado: $${c.amount.estimatedAmountCLP.toLocaleString('es-CL')}`]),
    ...(c.amount.percentile == null ? [] : [`Percentil del monto: ${decimals(c.amount.percentile * 100, 0)}`]),
  ]
  const ageText = c.age.age == null ? [] : [`${c.age.age} años${c.age.ageBand ? ` · tramo ${c.age.ageBand}` : ''}`]
  return [
    row('pendingDocuments', docDetails, NEUTRAL_TEXT),
    row('institution', conversion(c.institution)),
    row('amount', amountDetails),
    row('age', [...ageText, ...conversion(c.age)], NEUTRAL_TEXT, ageText),
  ]
}

/** Avisos de la lista: nunca dan a entender que la documentación está completa. */
export function priorityNotices(meta: PriorityMeta | undefined, items: Array<{ priority?: CommercialPriority }>): string[] {
  if (!meta) return []
  const notices: string[] = []
  if (meta.metricsSnapshotId == null) notices.push('Métricas históricas no disponibles; se usan valores neutrales donde corresponde.')
  if (items.some(i => i.priority?.components.pendingDocuments.known === false || i.priority?.missingData?.includes('PENDING_DOCUMENTS'))) notices.push('Hay solicitudes sin datos suficientes sobre documentos del cliente; ese criterio usa un valor neutral, no significa que tengan cero pendientes.')
  return notices
}

const CLIENT_DOCUMENT_LABELS: Record<string, string> = {
  'cedula-frente': 'Cédula frontal',
  'cedula-trasera': 'Cédula trasera',
  'signed-mandate': 'Mandato firmado',
}
export const clientDocumentLabel = (kind: string) => CLIENT_DOCUMENT_LABELS[kind] ?? kind.replace(/[-_]/g, ' ')
