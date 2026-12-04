import {
  adaptCallCenterGroups,
  type DashboardCallCenterMetrics,
  type DashboardCallCenterSummary,
} from '@/services/backofficeDashboardApi'

export interface CallCenterComparisonGroup extends DashboardCallCenterMetrics {
  users: Map<string | null, DashboardCallCenterMetrics>
}
export type CallCenterComparison = Map<string, CallCenterComparisonGroup>

const metrics = (value: DashboardCallCenterMetrics): DashboardCallCenterMetrics => ({
  managedRequests: value.managedRequests,
  estimatedPremiumsCLP: value.estimatedPremiumsCLP,
  averageTicketCLP: value.averageTicketCLP,
  sharePct: value.sharePct,
})

const zeroMetrics = (): DashboardCallCenterMetrics => ({
  managedRequests: 0,
  estimatedPremiumsCLP: 0,
  averageTicketCLP: 0,
  sharePct: 0,
})

/** Indexes only server-provided groups; legacy responses have no comparison breakdown. */
export function indexCallCenterComparison(data?: DashboardCallCenterSummary): CallCenterComparison | undefined {
  const groups = adaptCallCenterGroups(data)
  if (!groups) return undefined
  return new Map(groups.map(group => [group.key, {
    ...metrics(group),
    users: new Map(group.byUser.map(user => [user.userId, metrics(user)])),
  }]))
}

/** Missing groups/users in a valid comparison period have an explicit zero base. */
export function previousCallCenterMetrics(
  comparison: CallCenterComparison | undefined,
  groupKey: string,
  userId?: string | null,
): DashboardCallCenterMetrics | undefined {
  if (!comparison) return undefined
  const group = comparison.get(groupKey)
  if (!group) return zeroMetrics()
  if (userId === undefined) return metrics(group)
  return group.users.get(userId) ?? zeroMetrics()
}
