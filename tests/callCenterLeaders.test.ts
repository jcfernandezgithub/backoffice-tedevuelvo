import { describe, expect, test } from 'bun:test'
import { isRankableGroup, leadersOf } from '@/lib/callCenterLeaders'

const m = (managedRequests: number, estimatedPremiumsCLP: number, averageTicketCLP: number) =>
  ({ managedRequests, estimatedPremiumsCLP, averageTicketCLP, sharePct: 0 })

describe('estrellas de mayor aporte', () => {
  test('marca al líder de cada métrica por separado', () => {
    const l = leadersOf([m(10, 100, 10), m(5, 200, 40)])
    expect(l).toEqual({ managedRequests: 0, estimatedPremiumsCLP: 1, averageTicketCLP: 1 })
  })
  test('sin estrella cuando hay empate o todo es cero', () => {
    expect(leadersOf([m(5, 0, 0), m(5, 0, 0)])).toEqual({})
  })
  test('cuenta compartida y sin identificar no compiten', () => {
    const groups = [{ key: 'SHARED_ACCOUNT', ...m(99, 999, 99) }, { key: 'recoline.cl', ...m(1, 1, 1) }]
    expect(leadersOf(groups, g => isRankableGroup(g.key)).managedRequests).toBe(1)
    expect(isRankableGroup('UNIDENTIFIED')).toBe(false)
  })
})
