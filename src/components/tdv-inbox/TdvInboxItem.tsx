import { useState } from 'react'
import { ChevronDown, ExternalLink, Eye, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { formatInboxDate, formatWorkMinutes, GMAIL_LINKS_ENABLED, inboxLabel, institutionKey, institutionLabel, normalizePriority, priorityMeta, prioritySingular, safeGmailUrl, type TdvInboxEmail } from '@/lib/tdvInbox'
import { TdvInboxDetail } from './TdvInboxDetail'

export function TdvInboxItem({ email }: { email: TdvInboxEmail }) {
  const [open, setOpen] = useState(false)
  const priority = normalizePriority(email.prioridad)
  const url = safeGmailUrl(email.urlGmail)
  return (
    <Collapsible asChild open={open} onOpenChange={setOpen}>
      <li className="relative overflow-hidden rounded-lg border bg-card">
        <span className={cn('absolute inset-y-0 left-0 w-1', priorityMeta[priority].dot)} aria-hidden="true" />
        <CollapsibleTrigger className="group block w-full space-y-2 p-4 pb-2 pl-5 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-semibold">{institutionLabel(institutionKey(email))}</span>
              {email.tipoInstitucion && <span className="block text-xs text-muted-foreground">{inboxLabel(email.tipoInstitucion)}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-2 text-right">
              <span>
                <span className="block text-sm font-semibold tabular-nums">{formatWorkMinutes(email.minutosSinLeer)}</span>
                <span className="block text-xs text-muted-foreground">{prioritySingular[priority]}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </span>
          </span>
          <Badge variant="secondary" className="font-medium">{inboxLabel(email.clasificacion)}</Badge>
          <span className={cn('block break-words text-sm', !open && 'line-clamp-2')}>{email.asunto || 'Sin asunto'}</span>
          <span className="block text-xs text-muted-foreground">
            {formatInboxDate(email.fechaRecepcion)}{email.numeroRequerimiento && ` · Requerimiento N° ${email.numeroRequerimiento}`}
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-5 pr-4"><TdvInboxDetail email={email} url={url} /></CollapsibleContent>
        <div className="flex min-h-10 items-center justify-between gap-2 pb-2 pl-5 pr-2">
          {email.revisarContenido ? <span className="flex items-center gap-1.5 text-xs font-medium"><Eye className="h-3.5 w-3.5 text-primary" />Revisión recomendada</span> : <span />}
          {url && !open && (GMAIL_LINKS_ENABLED ? (
            <Button asChild variant="ghost" size="sm" className="gap-1.5 text-primary hover:text-accent-foreground"><a href={url} target="_blank" rel="noopener noreferrer">Abrir en Gmail<ExternalLink className="h-3.5 w-3.5" /></a></Button>
          ) : (
            <Button variant="ghost" size="sm" disabled className="gap-1.5 text-primary"><Lock className="h-3.5 w-3.5" />Abrir en Gmail</Button>
          ))}
        </div>
      </li>
    </Collapsible>
  )
}
