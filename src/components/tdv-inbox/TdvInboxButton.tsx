import { CheckCircle2, Clock, CloudOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { formatInboxDate, inboxAlert, type InboxAlert } from '@/lib/tdvInbox'
import type { TdvInboxState } from '@/hooks/useTdvInbox'
import { GmailIcon } from './GmailIcon'

const badgeStyle: Record<InboxAlert, string> = {
  critical: 'bg-inbox-critical text-destructive-foreground',
  attention: 'bg-inbox-attention text-inbox-on-color',
  pending: 'bg-inbox-pending text-inbox-on-color',
  recent: 'bg-primary text-primary-foreground',
  clear: 'bg-muted text-muted-foreground',
}

export function TdvInboxButton({ inbox, onClick }: { inbox: TdvInboxState; onClick: () => void }) {
  const { data, error, loading, updatedAt } = inbox
  const i = data?.indicadores
  const alert = i ? inboxAlert(i) : null
  const status = error ? 'Sin conexión con el servicio de correos'
    : !i ? (loading ? 'Cargando correos' : 'Actualización automática fuera de horario')
    : i.sinLeer === 0 ? 'Bandeja al día' : `${i.sinLeer} sin leer, ${i.criticos} críticos`
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const summary = error ? 'Sin conexión'
    : !i || !alert ? (loading ? 'Cargando…' : 'Fuera de horario')
    : {
      critical: count(i.criticos, 'crítico', 'críticos'), attention: `${i.atencion} en atención`,
      pending: count(i.pendientes, 'pendiente', 'pendientes'), recent: 'Sin atrasos', clear: 'Bandeja al día',
    }[alert]
  const critical = !error && alert === 'critical'
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" onClick={onClick} aria-label={`Correos sin leer: ${status}`}
          className={cn('h-14 w-full justify-start gap-3 rounded-xl bg-card px-4 shadow-md transition-shadow hover:bg-card hover:text-foreground hover:shadow-lg sm:w-auto',
            critical && 'border-inbox-critical/60 ring-2 ring-inbox-critical/15')}>
          <GmailIcon className="!h-7 !w-9 shrink-0" />
          <span className="flex flex-1 flex-col items-start leading-tight">
            <span className="text-sm font-semibold">Correos sin leer</span>
            <span className={cn('text-xs font-medium text-muted-foreground', critical && 'text-inbox-critical')}>{summary}</span>
          </span>
          <span className={cn('ml-1 inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-base font-bold tabular-nums', error || !alert ? badgeStyle.clear : badgeStyle[alert])}>
            {error ? <CloudOff className="h-4 w-4" />
              : !i ? (loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />)
              : i.sinLeer === 0 ? <CheckCircle2 className="h-4 w-4" /> : i.sinLeer}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="end" className="space-y-1">
        <p className="font-medium">{status}</p>
        {i && i.sinLeer > 0 && <p>{i.criticos} críticos · {i.atencion} en atención · {i.pendientes} pendientes · {i.recientes} recientes</p>}
        {updatedAt > 0 && <p className="text-muted-foreground">Actualizado el {formatInboxDate(updatedAt, ' a las ')}</p>}
      </TooltipContent>
    </Tooltip>
  )
}
