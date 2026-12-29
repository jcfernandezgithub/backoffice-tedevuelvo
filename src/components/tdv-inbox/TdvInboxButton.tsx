import { CheckCircle2, Clock, CloudOff, Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { formatInboxDate, inboxAlert, type InboxAlert } from '@/lib/tdvInbox'
import type { TdvInboxState } from '@/hooks/useTdvInbox'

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
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" onClick={onClick} aria-label={`Correos sin leer: ${status}`}
          className={cn('h-11 gap-2 sm:h-10', !error && alert === 'critical' && 'border-inbox-critical/50')}>
          <Mail className="h-4 w-4" />
          Correos sin leer
          <span className={cn('inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums', error || !alert ? badgeStyle.clear : badgeStyle[alert])}>
            {error ? <CloudOff className="h-3.5 w-3.5" />
              : !i ? (loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clock className="h-3.5 w-3.5" />)
              : i.sinLeer === 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : i.sinLeer}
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
