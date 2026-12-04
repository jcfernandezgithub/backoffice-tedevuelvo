import { useMemo, useState } from 'react'
import { Building2, ChevronDown, CircleHelp, Users } from 'lucide-react'
import { Money } from '@/components/common/Money'
import { DashboardComparison } from '@/components/DashboardComparison'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { countDelta, moneyDelta, rateDelta } from '@/lib/dashboardComparison'
import { indexCallCenterComparison, previousCallCenterMetrics } from '@/lib/callCenterBreakdownComparison'
import {
  adaptCallCenterGroups,
  type DashboardCallCenterMetrics,
  type DashboardCallCenterSummary,
} from '@/services/backofficeDashboardApi'

const formatPct = (value: number) => `${value.toLocaleString('es-CL', { maximumFractionDigits: 2 })}%`

function Metric({ label, field, current, previous, table = false }: {
  label: string
  field: keyof DashboardCallCenterMetrics
  current: DashboardCallCenterMetrics
  previous?: DashboardCallCenterMetrics
  table?: boolean
}) {
  const value = current[field]
  const previousValue = previous?.[field]
  const delta = previousValue === undefined || previousValue === 0
    ? undefined
    : field === 'sharePct'
      ? rateDelta(value, previousValue)
      : field === 'managedRequests'
        ? countDelta(value, previousValue)
        : moneyDelta(value, previousValue)
  const formatted = field === 'managedRequests'
    ? value.toLocaleString('es-CL')
    : field === 'sharePct'
      ? formatPct(value)
      : <Money value={value} />

  return (
    <div className={table ? 'min-w-28' : 'min-w-0 rounded-lg border border-callcenter-border bg-callcenter p-3'}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className={`${table ? 'text-sm' : 'text-lg'} mt-1 font-bold tabular-nums text-callcenter-foreground break-words`}>{formatted}</div>
      {previousValue === 0 && <p className="mt-2 text-xs text-muted-foreground">Sin base de comparación</p>}
      {delta && <DashboardComparison compact delta={delta} />}
    </div>
  )
}

export function CallCenterCompanyBreakdown({ data, comparison }: {
  data?: DashboardCallCenterSummary
  comparison?: DashboardCallCenterSummary
}) {
  const groups = adaptCallCenterGroups(data)
  const comparisonGroups = useMemo(() => indexCallCenterComparison(comparison), [comparison])
  const [expanded, setExpanded] = useState<string | null>(null)

  if (!groups) return null

  return (
    <section className="md:col-span-3 min-w-0 border-t border-callcenter-border pt-5" aria-label="Desglose por call center">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">Desglose por call center</h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Cómo se atribuyen las gestiones">
              <CircleHelp className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-80 text-xs leading-relaxed">
            Primera gestión histórica. La empresa y los datos del autor corresponden al directorio actual. La cuenta compartida conserva su venta sin repartirla. Sin identificar conserva ventas sin autor resoluble o sin empresa configurada.
          </TooltipContent>
        </Tooltip>
        <span className="ml-auto text-xs text-muted-foreground">Abre cada empresa para ver sus usuarios</span>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No hay gestiones para desglosar en el período seleccionado.</p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
          {groups.map(group => {
            const open = expanded === group.key
            const previousGroup = previousCallCenterMetrics(comparisonGroups, group.key)
            return (
              <Collapsible
                key={group.key}
                open={open}
                onOpenChange={value => setExpanded(value ? group.key : null)}
                className={`min-w-0 rounded-xl border border-callcenter-border bg-card ${open ? 'xl:col-span-2' : ''}`}
              >
                <div className="flex flex-wrap items-center gap-2 border-b border-callcenter-border px-4 py-3">
                  <span className="rounded-lg bg-callcenter p-2 text-callcenter-foreground"><Building2 className="h-4 w-4" /></span>
                  <div className="min-w-0">
                    <h4 className="truncate font-semibold">{group.label}</h4>
                    <p className="text-xs text-muted-foreground">{group.byUser.length.toLocaleString('es-CL')} {group.byUser.length === 1 ? 'usuario' : 'usuarios'}</p>
                  </div>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="ml-auto gap-1.5" aria-label={`${open ? 'Ocultar' : 'Ver'} usuarios de ${group.label}`}>
                      {open ? 'Ocultar usuarios' : 'Ver usuarios'}
                      <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                </div>
                <div className={`grid grid-cols-1 gap-2 p-3 min-[420px]:grid-cols-2 ${open ? 'lg:grid-cols-4' : ''}`}>
                  <Metric label="Solicitudes gestionadas" field="managedRequests" current={group} previous={previousGroup} />
                  <Metric label="Total primas estimadas" field="estimatedPremiumsCLP" current={group} previous={previousGroup} />
                  <Metric label="Ticket promedio" field="averageTicketCLP" current={group} previous={previousGroup} />
                  <Metric label="% de las gestionadas" field="sharePct" current={group} previous={previousGroup} />
                </div>
                <CollapsibleContent className="border-t border-callcenter-border p-3">
                  {group.byUser.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">Este grupo no tiene usuarios para mostrar.</p>
                  ) : (
                    <Table horizontalScroll className="min-w-[900px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Usuario</TableHead>
                          <TableHead>Correo</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Solicitudes</TableHead>
                          <TableHead>Primas estimadas</TableHead>
                          <TableHead>Ticket promedio</TableHead>
                          <TableHead>% del call center</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {group.byUser.map((user, index) => {
                          const previousUser = previousCallCenterMetrics(comparisonGroups, group.key, user.userId)
                          return (
                            <TableRow key={user.userId ?? `sin-identificar-${index}`}>
                              <TableCell className="font-medium">{user.name ?? 'Sin identificar'}</TableCell>
                              <TableCell className="break-all">{user.email ?? 'Sin identificar'}</TableCell>
                              <TableCell>
                                <Badge variant={user.active === null ? 'secondary' : user.active ? 'default' : 'outline'}>
                                  {user.active === null ? 'Desconocido' : user.active ? 'Activo' : 'Inactivo'}
                                </Badge>
                              </TableCell>
                              <TableCell><Metric label="Solicitudes" field="managedRequests" current={user} previous={previousUser} table /></TableCell>
                              <TableCell><Metric label="Primas" field="estimatedPremiumsCLP" current={user} previous={previousUser} table /></TableCell>
                              <TableCell><Metric label="Ticket" field="averageTicketCLP" current={user} previous={previousUser} table /></TableCell>
                              <TableCell><Metric label="Participación" field="sharePct" current={user} previous={previousUser} table /></TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CollapsibleContent>
              </Collapsible>
            )
          })}
        </div>
      )}
      <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Los porcentajes representan solicitudes gestionadas sobre el nivel superior, no primas.
      </p>
    </section>
  )
}
