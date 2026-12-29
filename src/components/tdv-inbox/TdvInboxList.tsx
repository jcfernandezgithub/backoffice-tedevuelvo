import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { TdvInboxEmail } from '@/lib/tdvInbox'
import { TdvInboxItem } from './TdvInboxItem'

export function TdvInboxList({ emails, remaining, onMore }: { emails: TdvInboxEmail[]; remaining: number; onMore: () => void }) {
  if (!emails.length) return (
    <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
      <SearchX className="h-8 w-8" />
      <p className="text-sm">No encontramos correos con los filtros seleccionados.</p>
    </div>
  )
  return (
    <div className="space-y-3">
      <ul className="space-y-2" aria-label="Correos sin leer">{emails.map((email) => <TdvInboxItem key={email.id} email={email} />)}</ul>
      {remaining > 0 && <Button variant="outline" className="w-full" onClick={onMore}>Mostrar más ({remaining} restantes)</Button>}
    </div>
  )
}
