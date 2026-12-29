import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { useTdvInbox } from '@/hooks/useTdvInbox'
import { TdvInboxButton } from './TdvInboxButton'
import { TdvInboxDrawer } from './TdvInboxDrawer'

/** Monitor de correos de Operación: una sola consulta alimenta el botón y el panel. */
export function TdvInbox() {
  const [open, setOpen] = useState(false)
  const onNewEmails = useCallback((count: number) => {
    toast(count === 1 ? 'Recibiste 1 nuevo correo en Operaciones.' : `Recibiste ${count} nuevos correos en Operaciones.`, {
      id: 'tdv-inbox-new', duration: 10_000, action: { label: 'Ver correos', onClick: () => setOpen(true) },
    })
  }, [])
  const inbox = useTdvInbox(onNewEmails)
  if (!inbox.allowed) return null
  return (
    <>
      <TdvInboxButton inbox={inbox} onClick={() => setOpen(true)} />
      <TdvInboxDrawer inbox={inbox} open={open} onOpenChange={setOpen} />
    </>
  )
}
