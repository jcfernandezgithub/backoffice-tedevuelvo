import { describe, expect, test } from 'bun:test'
import {
  adaptCallCenterGroups,
  DashboardApiError,
  validateDashboardResponse,
  CALL_CENTER_BREAKDOWN_CONTRACT,
  type DashboardCallCenterGroup,
  type DashboardCallCenterSummary,
  type DashboardMeta,
} from '../src/services/backofficeDashboardApi'
import { indexCallCenterComparison, previousCallCenterMetrics } from '../src/lib/callCenterBreakdownComparison'

const meta: DashboardMeta = {
  schemaVersion: '1.0', metricVersion: 'dashboard-total-premium-v2', datePolicy: 'legacy-iso-prefix-v1',
  bucketPolicy: 'legacy-dayjs-tz-string-v1', sortPolicy: 'legacy-dayjs-week-label-v1',
  range: { from: null, to: null }, generatedAt: '2026-12-04T16:00:00Z', readStartedAt: '2026-12-04T15:59:59Z',
  dataAsOf: null, consistency: 'direct-read-no-snapshot', currency: 'CLP', requestId: 'breakdown-test',
}
const base: DashboardCallCenterSummary = {
  totals: { managedRequests: 5, estimatedPremiumsCLP: 900000, averageTicketCLP: 180000 },
  byInsurance: ['DESGRAVAMEN', 'CESANTIA', 'AMBOS', 'UNKNOWN'].map((insurance, index) => ({
    insurance: insurance as 'DESGRAVAMEN' | 'CESANTIA' | 'AMBOS' | 'UNKNOWN',
    managedRequests: index === 0 ? 5 : 0,
    estimatedPremiumsCLP: index === 0 ? 900000 : 0,
    averageTicketCLP: index === 0 ? 180000 : 0,
    sharePct: index === 0 ? 100 : 0,
  })),
  meta,
}
const group = (key: string, label: string, managedRequests: number): DashboardCallCenterGroup => ({
  key, label, managedRequests,
  estimatedPremiumsCLP: managedRequests * 100000,
  averageTicketCLP: 100000,
  sharePct: managedRequests * 20,
  byUser: [{
    userId: `${key}-user`, name: 'Agente', email: `agente@${key}`, active: false,
    managedRequests, estimatedPremiumsCLP: managedRequests * 100000, averageTicketCLP: 100000, sharePct: 100,
  }],
})
const withBreakdown = (byCallCenter: DashboardCallCenterGroup[]): DashboardCallCenterSummary => ({
  ...base, byCallCenter,
  meta: { ...meta, contractVersion: CALL_CENTER_BREAKDOWN_CONTRACT, authorPolicy: 'first-event-author-current-directory-v1' },
})

describe('Dashboard: desglose de Call Center', () => {
  test('una respuesta antigua conserva totales y no fabrica desglose', () => {
    expect(() => validateDashboardResponse('call-center-summary', base)).not.toThrow()
    expect(adaptCallCenterGroups(base)).toBeNull()
    expect(base.totals.managedRequests).toBe(5)
  })

  test('un desglose vacío válido se distingue de una respuesta antigua', () => {
    const response = withBreakdown([])
    expect(() => validateDashboardResponse('call-center-summary', response)).not.toThrow()
    expect(adaptCallCenterGroups(response)).toEqual([])
  })

  test('conserva cuenta compartida, empresa nueva y orden del servidor', () => {
    const groups = [group('SHARED_ACCOUNT', 'Cuenta compartida', 3), group('nueva.cl', 'Nueva empresa', 2)]
    const response = withBreakdown(groups)
    validateDashboardResponse('call-center-summary', response)
    expect(adaptCallCenterGroups(response)).toBe(groups)
    expect(adaptCallCenterGroups(response)?.map(item => item.label)).toEqual(['Cuenta compartida', 'Nueva empresa'])
    expect(response.totals.managedRequests).toBe(5)
  })

  test('admite autores sin identificar, inactivos y estado desconocido', () => {
    const response = withBreakdown([{
      ...group('UNIDENTIFIED', 'Sin identificar', 5),
      byUser: [
        { userId: null, name: null, email: null, active: null, managedRequests: 2, estimatedPremiumsCLP: 200000, averageTicketCLP: 100000, sharePct: 40 },
        { userId: 'inactive', name: 'Agente inactivo', email: 'inactivo@recoline.cl', active: false, managedRequests: 3, estimatedPremiumsCLP: 300000, averageTicketCLP: 100000, sharePct: 60 },
      ],
    }])
    expect(() => validateDashboardResponse('call-center-summary', response)).not.toThrow()
    expect(response.byCallCenter?.[0].byUser[0]).toMatchObject({ userId: null, name: null, email: null, active: null })
    expect(response.byCallCenter?.[0].byUser[1].active).toBe(false)
  })

  test('si el contrato nuevo omite byCallCenter, mantiene los totales sin desglose', () => {
    const response = withBreakdown([])
    delete response.byCallCenter
    expect(() => validateDashboardResponse('call-center-summary', response)).not.toThrow()
    expect(adaptCallCenterGroups(response)).toBeNull()
  })

  test('una versión distinta no se interpreta como desglose compatible', () => {
    const response = { ...withBreakdown([group('recoline.cl', 'Recoline', 5)]), meta: { ...meta, contractVersion: 'otra-version' } }
    expect(adaptCallCenterGroups(response)).toBeNull()
  })

  test('rechaza métricas incompletas del contrato nuevo', () => {
    const response = withBreakdown([group('recoline.cl', 'Recoline', 5)])
    const invalid = { ...response, byCallCenter: [{ ...response.byCallCenter![0], sharePct: '100' }] }
    expect(() => validateDashboardResponse('call-center-summary', invalid)).toThrow(DashboardApiError)
  })

  test('compara por key y userId, con cero para grupos y usuarios ausentes', () => {
    const previous = indexCallCenterComparison(withBreakdown([group('recoline.cl', 'Recoline', 2)]))
    expect(previousCallCenterMetrics(previous, 'recoline.cl')?.managedRequests).toBe(2)
    expect(previousCallCenterMetrics(previous, 'recoline.cl', 'recoline.cl-user')?.managedRequests).toBe(2)
    expect(previousCallCenterMetrics(previous, 'gestorestdv.cl')).toEqual({ managedRequests: 0, estimatedPremiumsCLP: 0, averageTicketCLP: 0, sharePct: 0 })
    expect(previousCallCenterMetrics(previous, 'recoline.cl', 'otro-usuario')?.managedRequests).toBe(0)
  })

  test('la fila null tiene identidad propia y la respuesta antigua no habilita comparación', () => {
    const unresolved = { userId: null, name: null, email: null, active: null, managedRequests: 1, estimatedPremiumsCLP: 100000, averageTicketCLP: 100000, sharePct: 100 }
    const previous = indexCallCenterComparison(withBreakdown([{ ...group('UNIDENTIFIED', 'Sin identificar', 1), byUser: [unresolved] }]))
    expect(previousCallCenterMetrics(previous, 'UNIDENTIFIED', null)?.managedRequests).toBe(1)
    expect(indexCallCenterComparison(base)).toBeUndefined()
    expect(previousCallCenterMetrics(undefined, 'SHARED_ACCOUNT')).toBeUndefined()
  })
})
