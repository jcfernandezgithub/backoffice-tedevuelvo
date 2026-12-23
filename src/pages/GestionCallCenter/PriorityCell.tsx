import { ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { PRIORITY_LEVELS, formatPriorityScore, priorityBreakdown, priorityLevelLabel, type CommercialPriority, type PriorityLevel, type PriorityMeta } from '@/lib/callCenterPriority'

const levelStyle: Record<PriorityLevel, string> = {
  HIGH: 'border-priority-high/40 bg-priority-high/10 text-priority-high',
  MEDIUM: 'border-priority-medium/40 bg-priority-medium/10 text-priority-medium',
  LOW: 'border-priority-low/40 bg-priority-low/10 text-priority-low',
}
const barStyle: Record<PriorityLevel, string> = { HIGH: 'bg-priority-high', MEDIUM: 'bg-priority-medium', LOW: 'bg-priority-low' }

/** Nivel, puntaje y posición global, con el detalle de los cuatro componentes al abrirlo. */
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
          aria-label={`Prioridad comercial ${label}, ${priority.score} de 100, posición ${priority.rank}. Ver detalle`}
          className="group inline-flex items-center gap-2 rounded-md py-1 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={cn('inline-flex min-w-14 justify-center rounded-full border px-2 py-0.5 text-xs font-semibold', style)}>{label}</span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tabular-nums whitespace-nowrap">{formatPriorityScore(priority.score)}</span>
            <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">Posición #{priority.rank}</span>
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(22rem,calc(100vw-2rem))] space-y-3" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Prioridad comercial</p>
            <p className="text-lg font-semibold tabular-nums">{formatPriorityScore(priority.score)} <span className={cn('ml-1 rounded-full border px-2 py-0.5 align-middle text-xs', style)}>{label}</span></p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Posición por prioridad</p>
            <p className="text-lg font-semibold tabular-nums">#{priority.rank}</p>
          </div>
        </div>
        <ul className="space-y-3">
          {rows.map(row => (
            <li key={row.key} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{row.label}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">{row.points} pts · peso {row.weight}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className={cn('h-full rounded-full', row.known ? barStyle[priority.level] ?? barStyle.LOW : 'bg-muted-foreground/40')} style={{ width: `${row.fill * 100}%` }} />
              </div>
              {row.details.map(detail => <p key={detail} className={cn('text-xs', row.known ? 'text-muted-foreground' : 'italic text-muted-foreground')}>{detail}</p>)}
            </li>
          ))}
        </ul>
        <p className="border-t pt-2 text-xs text-muted-foreground">Es un puntaje para ordenar el trabajo, no una probabilidad de pago. La posición considera todo el resultado filtrado, no solo esta página.</p>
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
