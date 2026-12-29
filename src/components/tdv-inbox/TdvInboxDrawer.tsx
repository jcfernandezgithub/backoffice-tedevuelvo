import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Clock, Mail, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { emptyInboxFilters, filterInbox, formatInboxDate, type InboxFilters, type InboxSort } from '@/lib/tdvInbox'
import type { TdvInboxState } from '@/hooks/useTdvInbox'
import { TdvInboxFilters } from './TdvInboxFilters'
import { TdvInboxIndicators } from './TdvInboxIndicators'
import { TdvInboxList } from './TdvInboxList'
import { TdvInboxClear, TdvInboxError, TdvInboxOffHours } from './TdvInboxStates'

const PAGE_SIZE = 20

interface Props { inbox: TdvInboxState; open: boolean; onOpenChange: (open: boolean) => void }

export function TdvInboxDrawer({ inbox, open, onOpenChange }: Props) {
  const { data, error, fetching, loading, operating, refresh, updatedAt } = inbox
  const [filters, setFilters] = useState<InboxFilters>(emptyInboxFilters)
  const [sort, setSort] = useState<InboxSort>('oldest')
  const [limit, setLimit] = useState(PAGE_SIZE)
  useEffect(() => setLimit(PAGE_SIZE), [filters, sort])
  const emails = useMemo(() => filterInbox(data?.correos ?? [], filters, sort), [data, filters, sort])
  const connection = error ? { label: 'Sin conexión', dot: 'bg-inbox-critical' }
    : data ? { label: 'Conectado', dot: 'bg-inbox-recent' }
    : { label: loading ? 'Conectando' : 'Sin consultar', dot: 'bg-muted-foreground' }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-[680px]">
        <SheetHeader className="shrink-0 space-y-3 border-b p-4 pr-12 text-left sm:p-6 sm:pr-14">
          <div>
            <SheetTitle className="flex items-center gap-2"><Mail className="h-5 w-5 text-primary" />Monitor de correos</SheetTitle>
            <SheetDescription>Correos sin leer de los últimos 30 días</SheetDescription>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              {data && <><span className="text-3xl font-bold tabular-nums">{data.indicadores.sinLeer}</span><span className="text-sm text-muted-foreground">sin leer</span></>}
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-xs text-muted-foreground" aria-live="polite">
                <p className="flex items-center justify-end gap-1.5"><span className={cn('h-2 w-2 rounded-full', connection.dot)} />{connection.label}</p>
                <p>{fetching ? 'Actualizando…' : updatedAt > 0 ? `Actualizado el ${formatInboxDate(updatedAt, ' a las ')}` : 'Aún sin actualizar'}</p>
              </div>
              <Button variant="outline" size="icon" onClick={() => void refresh()} disabled={fetching} aria-label="Actualizar correos">
                <RefreshCw className={cn('h-4 w-4', fetching && 'animate-spin')} />
              </Button>
            </div>
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {loading ? <InboxSkeleton />
            : !data ? (error ? <TdvInboxError onRetry={() => void refresh()} /> : <TdvInboxOffHours onRefresh={() => void refresh()} />)
            : <>
              {error && (
                <div role="status" className="flex items-start gap-2 rounded-md border border-inbox-attention/50 bg-inbox-attention/10 p-3 text-sm">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="flex-1">Mostrando información de la última actualización exitosa.</span>
                  <Button variant="link" className="h-auto p-0" disabled={fetching} onClick={() => void refresh()}>Reintentar</Button>
                </div>
              )}
              {!operating && (
                <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span className="flex-1">Actualización automática de lunes a viernes, de 09:00 a 19:00.</span>
                  <Button variant="link" className="h-auto p-0" disabled={fetching} onClick={() => void refresh()}>Actualizar ahora</Button>
                </div>
              )}
              {data.indicadores.sinLeer === 0 ? <TdvInboxClear /> : <>
                <TdvInboxIndicators indicators={data.indicadores} selected={filters.priority} onSelect={(priority) => setFilters((f) => ({ ...f, priority }))} />
                <TdvInboxFilters emails={data.correos} filters={filters} onChange={setFilters} sort={sort} onSort={setSort} shown={emails.length} />
                <TdvInboxList emails={emails.slice(0, limit)} remaining={Math.max(0, emails.length - limit)} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
              </>}
            </>}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function InboxSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Cargando correos">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-20" />)}</div>
      <Skeleton className="h-10" />
      {[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-32" />)}
    </div>
  )
}
