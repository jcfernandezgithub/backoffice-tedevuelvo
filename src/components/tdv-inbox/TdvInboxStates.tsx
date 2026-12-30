import type { ReactNode } from 'react'
import { CheckCircle2, Clock, CloudOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

function State({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      {icon}
      <div className="max-w-sm space-y-1"><p className="font-semibold">{title}</p><p className="text-sm text-muted-foreground">{text}</p></div>
      {children}
    </div>
  )
}
export const TdvInboxClear = () => <State icon={<CheckCircle2 className="h-10 w-10 text-inbox-recent" />} title="Todo al día" text="No tienes correos pendientes de lectura en los últimos 30 días." />
export const TdvInboxError = ({ onRetry }: { onRetry: () => void }) => (
  <State icon={<CloudOff className="h-10 w-10 text-muted-foreground" />} title="No pudimos actualizar los correos." text="Intenta nuevamente en unos minutos."><Button variant="outline" onClick={onRetry}>Reintentar</Button></State>
)
export const TdvInboxOffHours = ({ onRefresh }: { onRefresh: () => void }) => (
  <State icon={<Clock className="h-10 w-10 text-muted-foreground" />} title="Fuera de horario" text="Actualización automática de lunes a viernes, de 09:00 a 19:00."><Button variant="outline" onClick={onRefresh}>Actualizar ahora</Button></State>
)
