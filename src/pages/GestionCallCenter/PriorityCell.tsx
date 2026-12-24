import { ChevronDown, HelpCircle } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { PRIORITY_CRITERIA, PRIORITY_LEVELS, formatPriorityScore, formatWeight, priorityBreakdown, priorityImpactLabel, priorityLevelLabel, type CommercialPriority, type PriorityImpact, type PriorityLevel, type PriorityMeta } from '@/lib/callCenterPriority'

const levelStyle: Record<PriorityLevel, string> = {
  HIGH: 'border-priority-high/40 bg-priority-high/10 text-priority-high',
  MEDIUM: 'border-priority-medium/40 bg-priority-medium/10 text-priority-medium',
  LOW: 'border-priority-low/40 bg-priority-low/10 text-priority-low',
}
const impactStyle: Record<PriorityImpact, string> = {
  high: 'border-priority-high/40 bg-priority-high/10 text-priority-high',
  medium: 'border-priority-medium/40 bg-priority-medium/10 text-priority-medium',
  low: 'border-priority-low/40 bg-priority-low/10 text-priority-low',
  neutral: 'border-border bg-muted text-muted-foreground',
}
const impactBar: Record<PriorityImpact, string> = { high: 'bg-priority-high', medium: 'bg-priority-medium', low: 'bg-priority-low', neutral: 'bg-muted-foreground/40' }

/** Ranking global destacado; el puntaje se explica al abrir el detalle. */
export function PriorityCell({ priority, meta }: { priority?: CommercialPriority; meta?: PriorityMeta }) {
  if (!priority) return <span className="text-muted-foreground">—</span>
  const label = priorityLevelLabel(priority.level)
  const style = levelStyle[priority.level] ?? levelStyle.LOW
  const rows = priorityBreakdown(priority, meta?.historicalMetricsRedacted ?? false)
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={e => e.stopPropagation()}
          aria-label={`Ranking #${priority.rank}, prioridad ${label}. Ver por qué`}
          className="group inline-flex flex-col items-start gap-1.5 rounded-md py-1 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="inline-flex items-center gap-2">
            <span className="text-2xl font-bold leading-none tabular-nums text-primary whitespace-nowrap">#{priority.rank}</span>
            <span className={cn('inline-flex min-w-14 justify-center rounded-full border px-2 py-0.5 text-xs font-medium', style)}>{label}</span>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-medium text-primary underline-offset-2 group-hover:underline">¿Por qué?<ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" /></span>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-[min(48rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto space-y-3" onClick={e => e.stopPropagation()}>
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Ranking comercial</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-primary">#{priority.rank} <span className={cn('ml-1 rounded-full border px-2 py-0.5 align-middle text-xs font-medium', style)}>Prioridad {label.toLowerCase()}</span></p>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">El #1 tiene la mayor prioridad del resultado filtrado.</p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">¿Por qué tiene este ranking?</p>
          <p className="text-sm text-muted-foreground">Puntaje: <span className="tabular-nums">{formatPriorityScore(priority.score)}</span>. Estos cuatro criterios explican su lugar en el ranking:</p>
        </div>
        <ul className="space-y-3">
          {rows.map(row => (
            <li key={row.key} className="space-y-1.5 rounded-md border bg-muted/30 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{row.label}</span>
                <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium', impactStyle[row.impact])}>{priorityImpactLabel(row.impact)}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className={cn('h-full rounded-full', impactBar[row.impact])} style={{ width: `${row.fill * 100}%` }} />
                </div>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground"><span className="font-semibold text-foreground">{row.points}</span> de {row.maxPoints} pts</span>
              </div>
              {row.details.map(detail => <p key={detail} className={cn('text-xs text-foreground', !row.known && 'italic text-muted-foreground')}>{detail}</p>)}
              <p className="text-xs text-muted-foreground">{row.criterion}</p>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="text-muted-foreground">Total ({rows.map(row => row.points).join(' + ')})</span>
          <span className="font-semibold tabular-nums">{formatPriorityScore(priority.score)}</span>
        </div>
        <p className="border-t pt-2 text-xs text-muted-foreground">Es un puntaje para ordenar el trabajo, no una probabilidad de pago. El ranking considera todo el resultado filtrado, no solo esta página.</p>
      </PopoverContent>
    </Popover>
  )
}

/** Explica la regla general del puntaje con los pesos y umbrales que informa el servidor. */
export function PriorityCriteriaHelp({ meta }: { meta: PriorityMeta }) {
  const keys = (Object.keys(PRIORITY_CRITERIA) as Array<keyof typeof PRIORITY_CRITERIA>).filter(key => meta.weights?.[key] != null).sort((a, b) => meta.weights[b] - meta.weights[a])
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />¿Cómo se calcula?
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-[min(48rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto space-y-3">
        <div>
          <p className="text-sm font-semibold">Cómo se calcula el ranking</p>
          <p className="text-sm text-muted-foreground">El #1 tiene la mayor prioridad del resultado filtrado. Su lugar en el ranking se basa en un puntaje de 0 a 100 que suma cuatro criterios.</p>
        </div>
        <ul className="space-y-2">
          {keys.map(key => (
            <li key={key} className="flex gap-3">
              <span className="w-12 shrink-0 text-right text-sm font-semibold tabular-nums">{formatWeight(meta.weights[key])}</span>
              <span>
                <span className="block text-sm font-medium">{PRIORITY_CRITERIA[key].label}</span>
                <span className="block text-xs text-muted-foreground">{PRIORITY_CRITERIA[key].criterion}</span>
              </span>
            </li>
          ))}
        </ul>
        {meta.levels && <div className="flex flex-wrap gap-2 border-t pt-3 text-xs">
          <span className={cn('rounded-full border px-2 py-0.5 font-medium', levelStyle.HIGH)}>Alta: {meta.levels.highFrom} o más</span>
          <span className={cn('rounded-full border px-2 py-0.5 font-medium', levelStyle.MEDIUM)}>Media: {meta.levels.mediumFrom} a {meta.levels.highFrom - 1}</span>
          <span className={cn('rounded-full border px-2 py-0.5 font-medium', levelStyle.LOW)}>Baja: menos de {meta.levels.mediumFrom}</span>
        </div>}
        <p className="text-xs text-muted-foreground">Documentos del cliente: cédula frontal, cédula trasera y mandato firmado. Tenerlos completos no confirma que estén listos los requisitos administrativos.</p>
        <p className="text-xs text-muted-foreground">Cuando falta información para evaluar un criterio, recibe un valor neutral. No tener archivos válidos del cliente significa documentos pendientes, no falta de datos. Abre «¿Por qué?» en cada solicitud para ver su detalle. No es una probabilidad de pago.</p>
      </PopoverContent>
    </Popover>
  )
}

/** Filtro por nivel aplicado en el servidor; los conteos vienen del servidor e ignoran este filtro. */
export function PriorityLevelFilter({ value, counts, onChange, disabled }: { value?: PriorityLevel; counts?: Record<PriorityLevel, number>; onChange: (level?: PriorityLevel) => void; disabled?: boolean }) {
  const chip = (level: PriorityLevel | undefined, text: string, count?: number) => {
    const active = value === level
    return (
      <button
        key={level ?? 'all'}
        type="button"
        disabled={disabled}
        aria-pressed={active}
        onClick={() => onChange(level)}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
          level ? levelStyle[level] : 'border-border bg-background text-foreground',
          active ? 'ring-2 ring-ring ring-offset-1 ring-offset-background' : 'hover:brightness-95',
        )}
      >
        {text}
        {count !== undefined && <span className="tabular-nums font-semibold">{count.toLocaleString('es-CL')}</span>}
      </button>
    )
  }
  return (
    <div role="group" aria-label="Filtrar por prioridad comercial" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">Prioridad comercial</span>
      {chip(undefined, 'Todas')}
      {PRIORITY_LEVELS.map(level => chip(level, priorityLevelLabel(level), counts?.[level]))}
    </div>
  )
}
