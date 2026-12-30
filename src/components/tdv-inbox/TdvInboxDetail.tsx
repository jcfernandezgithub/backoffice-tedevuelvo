import { ExternalLink, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatInboxDate, formatWorkMinutes, GMAIL_LINKS_DISABLED_NOTE, GMAIL_LINKS_ENABLED, inboxLabel, institutionKey, institutionLabel, normalizePriority, prioritySingular, type TdvInboxEmail } from '@/lib/tdvInbox'

export function TdvInboxDetail({ email, url }: { email: TdvInboxEmail; url: string | null }) {
  const rows: [string, string][] = [
    ['Institución', institutionLabel(institutionKey(email))],
    ['Remitente', email.remitente || 'No informado'],
    ['Asunto', email.asunto || 'Sin asunto'],
    ['Clasificación', `${inboxLabel(email.clasificacion)} (orientativa)`],
    ['N° de requerimiento', email.numeroRequerimiento ?? 'No informado'],
    ['Recepción', formatInboxDate(email.fechaRecepcion)],
    ['Antigüedad laboral', formatWorkMinutes(email.minutosSinLeer)],
    ['Prioridad', prioritySingular[normalizePriority(email.prioridad)]],
    ['Contenido', email.tieneExtracto ? 'Disponible en Gmail' : 'Sin extracto detectado'],
  ]
  return (
    <div className="mt-2 space-y-4 border-t py-4">
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
        {rows.map(([label, value]) => <div key={label} className="contents"><dt className="text-muted-foreground">{label}</dt><dd className="break-words">{value}</dd></div>)}
      </dl>
      {url ? (
        <div className="space-y-2">
          {GMAIL_LINKS_ENABLED ? (
            <Button asChild className="gap-2"><a href={url} target="_blank" rel="noopener noreferrer">Abrir correo original<ExternalLink className="h-4 w-4" /></a></Button>
          ) : (
            <Button disabled className="gap-2"><Lock className="h-4 w-4" />Abrir correo original</Button>
          )}
          <p className="text-xs text-muted-foreground">{GMAIL_LINKS_ENABLED ? 'Necesitas acceso a la cuenta corporativa de Gmail.' : GMAIL_LINKS_DISABLED_NOTE}</p>
          <p className="text-xs text-muted-foreground">El correo dejará de aparecer aquí cuando Gmail lo registre como leído y se actualice el monitor.</p>
        </div>
      ) : <p className="text-sm text-muted-foreground">Este correo no tiene un enlace válido a Gmail.</p>}
    </div>
  )
}
