import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarChart3 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { LEADER_METRICS, groupColor, type LeaderMetric } from '@/lib/callCenterLeaders'
import type { DashboardCallCenterGroup } from '@/services/backofficeDashboardApi'

const money = (v: number) => `$${Math.round(v).toLocaleString('es-CL')}`
const compactMoney = (v: number) => v >= 1_000_000
  ? `$${(v / 1_000_000).toLocaleString('es-CL', { maximumFractionDigits: 1 })}M`
  : v >= 1_000 ? `$${Math.round(v / 1_000).toLocaleString('es-CL')}k` : money(v)
const formatValue = (field: LeaderMetric, v: number, compact = false) =>
  field === 'managedRequests' ? v.toLocaleString('es-CL') : compact ? compactMoney(v) : money(v)

const TOP_USERS = 10

export function CallCenterContributionChart({ groups }: { groups: DashboardCallCenterGroup[] }) {
  const [level, setLevel] = useState<'company' | 'user'>('company')
  const [metric, setMetric] = useState<LeaderMetric>('estimatedPremiumsCLP')

  const rows = useMemo(() => {
    const items = level === 'company'
      ? groups.map(g => ({ id: g.key, name: g.label, group: g.label, value: g[metric], color: groupColor(groups, g.key) }))
      : groups.flatMap(g => g.byUser.map((u, i) => ({
          id: `${g.key}-${u.userId ?? i}`,
          name: u.name ?? u.email ?? 'Sin identificar',
          group: g.label,
          value: u[metric],
          color: groupColor(groups, g.key),
        })))
    return items.filter(r => r.value > 0).sort((a, b) => b.value - a.value).slice(0, level === 'user' ? TOP_USERS : undefined)
  }, [groups, level, metric])

  const totalUsers = groups.reduce((n, g) => n + g.byUser.length, 0)
  const metricLabel = LEADER_METRICS.find(m => m.field === metric)!.label
  const height = Math.max(160, rows.length * 44 + 30)

  return (
    <div className="min-w-0 rounded-xl border bg-card p-3 sm:p-4" aria-label="Gráfico de aporte por call center">
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-sm font-semibold">¿Quién aporta más?</h4>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center lg:ml-auto">
          <Tabs value={level} onValueChange={v => setLevel(v as typeof level)}>
            <TabsList className="grid w-full grid-cols-2 sm:w-auto">
              <TabsTrigger value="company">Call centers</TabsTrigger>
              <TabsTrigger value="user">Usuarios</TabsTrigger>
            </TabsList>
          </Tabs>
          <ToggleGroup
            type="single"
            value={metric}
            onValueChange={v => v && setMetric(v as LeaderMetric)}
            variant="outline"
            size="sm"
            className="grid grid-cols-3 sm:flex"
            aria-label="Métrica del gráfico"
          >
            {LEADER_METRICS.map(m => (
              <ToggleGroupItem key={m.field} value={m.field} className="text-xs">{m.label}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Sin datos para graficar en el período.</p>
      ) : (
        <div style={{ height }} className="w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 64, bottom: 0, left: 0 }} barCategoryGap={8}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(v: string) => (v.length > 16 ? `${v.slice(0, 15)}…` : v)}
              />
              <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const r = payload[0].payload as (typeof rows)[number]
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
                      <p className="font-semibold">{r.name}</p>
                      {level === 'user' && <p className="text-muted-foreground">{r.group}</p>}
                      <p className="mt-1 tabular-nums">{metricLabel}: <strong>{formatValue(metric, r.value)}</strong></p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28} isAnimationActive={false}>
                {rows.map(r => <Cell key={r.id} fill={r.color} />)}
                <LabelList
                  dataKey="value"
                  position="right"
                  className="fill-foreground"
                  style={{ fontSize: 12, fontWeight: 600 }}
                  formatter={(v: number) => formatValue(metric, v, true)}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {groups.map(g => (
          <span key={g.key} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: groupColor(groups, g.key) }} />
            {g.label}
          </span>
        ))}
        {level === 'user' && totalUsers > TOP_USERS && <span className="sm:ml-auto">Top {TOP_USERS} de {totalUsers} usuarios</span>}
      </div>
    </div>
  )
}
