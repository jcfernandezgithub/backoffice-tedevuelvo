import type { DashboardCallCenterGroup, DashboardCallCenterMetrics } from '@/services/backofficeDashboardApi'

export type LeaderMetric = 'estimatedPremiumsCLP' | 'averageTicketCLP' | 'managedRequests'
export const LEADER_METRICS: { field: LeaderMetric; label: string }[] = [
  { field: 'estimatedPremiumsCLP', label: 'Primas' },
  { field: 'averageTicketCLP', label: 'Ticket promedio' },
  { field: 'managedRequests', label: 'Solicitudes' },
]

/** Groups that are not real companies (shared account / unidentified) never receive stars. */
export const isRankableGroup = (key: string) => !/^(SHARED_ACCOUNT|UNIDENTIFIED)$/.test(key)

/** Returns, per metric, the index of the unique leader (ties or zero values give no leader). */
export function leadersOf<T extends DashboardCallCenterMetrics>(items: T[], eligible: (item: T) => boolean = () => true) {
  const result: Partial<Record<LeaderMetric, number>> = {}
  for (const { field } of LEADER_METRICS) {
    let best = -1, bestValue = 0, tie = false
    items.forEach((item, i) => {
      if (!eligible(item)) return
      const v = item[field]
      if (v > bestValue) { best = i; bestValue = v; tie = false }
      else if (v === bestValue && v > 0) tie = true
    })
    if (best >= 0 && !tie) result[field] = best
  }
  return result
}

export const leaderFieldsFor = (leaders: Partial<Record<LeaderMetric, number>>, index: number) =>
  LEADER_METRICS.filter(m => leaders[m.field] === index)

export const groupColor = (groups: DashboardCallCenterGroup[], key: string) => {
  const rankable = groups.filter(g => isRankableGroup(g.key))
  const i = rankable.findIndex(g => g.key === key)
  return i < 0 ? 'hsl(var(--cc-neutral))' : `hsl(var(--cc-${(i % 5) + 1}))`
}
