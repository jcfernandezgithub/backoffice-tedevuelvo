import { cn } from '@/lib/utils'
import { priorityMeta, type InboxPriority, type TdvInboxIndicators as Indicators } from '@/lib/tdvInbox'

const cards: [InboxPriority, keyof Indicators][] = [['RECIENTE', 'recientes'], ['PENDIENTE', 'pendientes'], ['ATENCION', 'atencion'], ['CRITICO', 'criticos']]

interface Props { indicators: Indicators; selected: InboxPriority | ''; onSelect: (value: InboxPriority | '') => void }

export function TdvInboxIndicators({ indicators, selected, onSelect }: Props) {
  const toggle = (value: InboxPriority) => onSelect(selected === value ? '' : value)
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Filtrar por prioridad">
        {cards.map(([priority, key]) => {
          const meta = priorityMeta[priority]
          return (
            <button key={priority} type="button" aria-pressed={selected === priority} onClick={() => toggle(priority)}
              className={cn('rounded-lg border p-3 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', meta.tint, selected === priority && 'ring-2 ring-primary')}>
              <span className="flex items-center gap-1.5 text-xs font-medium"><span className={cn('h-2.5 w-2.5 rounded-full', meta.dot)} />{meta.label}</span>
              <span className="mt-1 block text-2xl font-bold leading-none tabular-nums">{indicators[key]}</span>
              <span className="mt-1.5 block text-xs text-muted-foreground">{meta.range}</span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Tiempos en minutos laborales.</span>
        {indicators.sinFecha > 0 && (
          <button type="button" aria-pressed={selected === 'SIN_FECHA'} onClick={() => toggle('SIN_FECHA')}
            className={cn('rounded-full border px-2.5 py-1 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', selected === 'SIN_FECHA' && 'border-primary text-foreground')}>
            Sin fecha: {indicators.sinFecha}
          </button>
        )}
      </div>
    </div>
  )
}
