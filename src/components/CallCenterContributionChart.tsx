import { useMemo, useState } from 'react'
import { BarChart3, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { LEADER_METRICS, groupColor, type LeaderMetric } from '@/lib/callCenterLeaders'
import type { DashboardCallCenterGroup } from '@/services/backofficeDashboardApi'

const formatValue = (field: LeaderMetric, v: number) =>
  field === 'managedRequests' ? v.toLocaleString('es-CL') : `$${Math.round(v).toLocaleString('es-CL')}`

const TOP_USERS = 10
const STORAGE_KEY = 'dashboard-callcenter-chart-open'

export function CallCenterContributionChart({ groups }: { groups: DashboardCallCenterGroup[] }) {
  const [open, setOpen] = useState(() => localStorage.getItem(STORAGE_KEY) !== 'false')
  const [level, setLevel] = useState<'company' | 'user'>('company')
  const [metric, setMetric] = useState<LeaderMetric>('estimatedPremiumsCLP')
  const [showAll, setShowAll] = useState(false)

  const toggle = (value: boolean) => { setOpen(value); localStorage.setItem(STORAGE_KEY, String(value)) }

  const all = useMemo(() => {
    const items = level === 'company'
      ? groups.map(g => ({ id: g.key, name: g.label, group: null as string | null, value: g[metric], color: groupColor(groups, g.key) }))
      : groups.flatMap(g => g.byUser.map((u, i) => ({
          id: `${g.key}-${u.userId ?? i}`,
          name: u.name ?? u.email ?? 'Sin identificar',
          group: g.label,
          value: u[metric],
          color: groupColor(groups, g.key),
        })))
    return items.filter(r => r.value > 0).sort((a, b) => b.value - a.value)
  }, [groups, level, metric])

  const rows = level === 'user' && !showAll ? all.slice(0, TOP_USERS) : all
  const max = all[0]?.value ?? 0
  const total = all.reduce((s, r) => s + r.value, 0)
  const metricLabel = LEADER_METRICS.find(m => m.field === metric)!.label

  return (
    <Collapsible open={open} onOpenChange={toggle} className="min-w-0 rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        <BarChart3 className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-sm font-semibold">¿Quién aporta más?</h4>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="ml-auto gap-1.5">
            {open ? 'Ocultar gráfico' : 'Ver gráfico'}
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent className="border-t px-3 pb-4 pt-3 sm:px-4">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Tabs value={level} onValueChange={v => { setLevel(v as typeof level); setShowAll(false) }}>
            <TabsList className="grid w-full grid-cols-2 sm:w-auto">
              <TabsTrigger value="company">Por call center</TabsTrigger>
              <TabsTrigger value="user">Por usuario</TabsTrigger>
            </TabsList>
          </Tabs>
          <ToggleGroup
            type="single"
            value={metric}
            onValueChange={v => v && setMetric(v as LeaderMetric)}
            variant="outline"
            size="sm"
            className="grid grid-cols-3 sm:ml-auto sm:flex"
            aria-label="Medir por"
          >
            {LEADER_METRICS.map(m => (
              <ToggleGroupItem key={m.field} value={m.field} className="px-3 text-sm">{m.label}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Sin datos para graficar en el período.</p>
        ) : (
          <ol className="space-y-3" aria-label={`Ranking por ${metricLabel.toLowerCase()}`}>
            {rows.map((r, i) => {
              const pct = max > 0 ? (r.value / max) * 100 : 0
              const share = metric !== 'averageTicketCLP' && total > 0 ? (r.value / total) * 100 : null
              return (
                <li key={r.id} className="min-w-0">
                  <div className="mb-1 flex items-baseline gap-2">
                    <span className="w-5 shrink-0 text-right text-xs font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-medium leading-tight text-foreground">
                        <span className="break-words">{r.name}</span>
                      </p>
                      {r.group && <p className="text-xs text-muted-foreground">{r.group}</p>}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums text-foreground">{formatValue(metric, r.value)}</p>
                      {share !== null && <p className="text-xs tabular-nums text-muted-foreground">{share.toLocaleString('es-CL', { maximumFractionDigits: 1 })}% del total</p>}
                    </div>
                  </div>
                  <div className="ml-7 h-2.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(pct, 2)}%`, background: r.color }} />
                  </div>
                </li>
              )
            })}
          </ol>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          {groups.map(g => (
            <span key={g.key} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: groupColor(groups, g.key) }} />
              {g.label}
            </span>
          ))}
          {level === 'user' && all.length > TOP_USERS && (
            <Button variant="link" size="sm" className="h-auto p-0 text-xs sm:ml-auto" onClick={() => setShowAll(v => !v)}>
              {showAll ? `Ver solo los ${TOP_USERS} primeros` : `Ver los ${all.length} usuarios`}
            </Button>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
