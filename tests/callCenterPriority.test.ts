import { describe, expect, test } from 'bun:test'
import { formatPriorityScore, formatWeight, priorityBreakdown, priorityLevelLabel, priorityNotices, type CommercialPriority } from '../src/lib/callCenterPriority'
import { documentUploadQuery, readDocumentFilters, writeDocumentFilters, weeklyDocumentFilters } from '../src/lib/callCenterDocumentUploads'

const priority = (over: Partial<CommercialPriority['components']> = {}): CommercialPriority => ({
  score: 72, level: 'HIGH', rank: 3, formulaVersion: 'cc-priority-v1', missingData: [],
  components: {
    pendingDocuments: { known: true, score: 75, weight: 0.35, points: 26.25, requiredCount: 4, pendingCount: 1, pendingKinds: ['cedula-identidad'] },
    institution: { known: true, score: 80, weight: 0.25, points: 20, conversionRate: 0.325, sampleSize: 420 },
    amount: { known: true, score: 91, weight: 0.25, points: 22.75, estimatedAmountCLP: 1234567, percentile: 0.91 },
    age: { known: true, score: 20, weight: 0.15, points: 3, conversionRate: 0.2, sampleSize: 90, age: 45, ageBand: '45-54' },
    ...over,
  },
})

describe('Prioridad comercial cc-priority-v1', () => {
  test('score is shown over 100, never as a percentage; levels are labelled', () => {
    expect(formatPriorityScore(72)).toBe('72/100')
    expect(formatPriorityScore(72)).not.toContain('%')
    expect([priorityLevelLabel('HIGH'), priorityLevelLabel('MEDIUM'), priorityLevelLabel('LOW')]).toEqual(['Alta', 'Media', 'Baja'])
    expect(formatWeight(0.35)).toBe('35 %')
  })
  test('explains the four components with weight and points', () => {
    const rows = priorityBreakdown(priority(), false)
    expect(rows.map(r => r.key)).toEqual(['pendingDocuments', 'institution', 'amount', 'age'])
    expect(rows[0]).toMatchObject({ weight: '35 %', points: '26,25', fill: 0.75 })
    expect(rows[0].details[0]).toBe('1 de 4 documentos del cliente pendientes')
    expect(rows[1].details[0]).toBe('Conversión histórica: 32,5 % · 420 casos')
    expect(rows[2].details).toEqual(['Monto estimado: $1.234.567', 'Percentil del monto: 91'])
  })
  test('each criterion states its rule and how much it contributed; missing data reads as no data', () => {
    const rows = priorityBreakdown(priority({ pendingDocuments: { known: false, score: 50, weight: 0.35, points: 17.5, requiredCount: null, pendingCount: null, pendingKinds: [] } }), false)
    expect(rows.map(r => r.impact)).toEqual(['neutral', 'high', 'high', 'low'])
    expect(rows.map(r => r.maxPoints)).toEqual(['35', '25', '25', '15'])
    expect(rows.every(r => r.criterion.length > 0)).toBe(true)
    expect(priorityBreakdown(priority({ amount: { known: true, score: 50, weight: 0.25, points: 12.5, estimatedAmountCLP: 500000, percentile: 0.5 } }), false)[2].impact).toBe('medium')
  })
  test('unknown pending documents are neutral, never zero pending or complete', () => {
    const rows = priorityBreakdown(priority({ pendingDocuments: { known: false, score: 50, weight: 0.35, points: 17.5, requiredCount: null, pendingCount: null, pendingKinds: [] } }), false)
    expect(rows[0].details).toEqual(['Sin datos suficientes · valor neutral'])
    expect(rows[0].details.join(' ')).not.toMatch(/\b0\b|complet/i)
  })
  test('redacted or null historical metrics are hidden, never invented', () => {
    expect(priorityBreakdown(priority(), true)[1].details).toEqual([])
    expect(priorityBreakdown(priority(), true)[3].details).toEqual(['45 años · tramo 45-54'])
    const nullRate = priority({ institution: { known: true, score: 50, weight: 0.25, points: 12.5, conversionRate: null, sampleSize: null } })
    expect(priorityBreakdown(nullRate, false)[1].details).toEqual([])
  })
  test('an age can be present while its component is unknown', () => {
    const rows = priorityBreakdown(priority({ age: { known: false, score: 50, weight: 0.15, points: 7.5, conversionRate: null, sampleSize: null, age: 45, ageBand: '45-54' } }), false)
    expect(rows[3].details).toEqual(['Sin datos suficientes · valor neutral', '45 años · tramo 45-54'])
  })
  test('notices explain missing metrics and missing document requirements', () => {
    const meta = { metricsSnapshotId: null } as any
    const notices = priorityNotices(meta, [{ priority: { ...priority(), missingData: ['PENDING_DOCUMENTS'] } }])
    expect(notices).toHaveLength(2)
    expect(priorityNotices({ metricsSnapshotId: 'm1' } as any, [{ priority: priority() }])).toEqual([])
    expect(priorityNotices(undefined, [])).toEqual([])
  })
})

describe('Orden y filtro por prioridad en el servidor', () => {
  test('sends sort and priorityLevel; Todos omits the parameter; default order is unchanged', () => {
    expect(documentUploadQuery({ ...weeklyDocumentFilters, sort: 'priority_desc', priorityLevel: 'HIGH' })).toBe('preset=current_week&sort=priority_desc&priorityLevel=HIGH&page=1&limit=20')
    expect(documentUploadQuery(weeklyDocumentFilters)).toBe('preset=current_week&page=1&limit=20')
    expect(() => documentUploadQuery({ ...weeklyDocumentFilters, sort: 'x' as any })).toThrow()
    expect(() => documentUploadQuery({ ...weeklyDocumentFilters, priorityLevel: 'ALL' as any })).toThrow()
  })
  test('URL keeps sort and level, drops invalid values and never stores the export token', () => {
    const params = writeDocumentFilters(new URLSearchParams(), { ...weeklyDocumentFilters, sort: 'priority_asc', priorityLevel: 'LOW', snapshotToken: 'tok' })
    expect(params.get('cc_snapshotToken')).toBeNull()
    expect(readDocumentFilters(params)).toMatchObject({ sort: 'priority_asc', priorityLevel: 'LOW', page: 1 })
    const bad = readDocumentFilters(new URLSearchParams('cc_sort=hack&cc_priorityLevel=TODOS&cc_snapshotToken=tok'))
    expect(bad.sort).toBeUndefined()
    expect(bad.priorityLevel).toBeUndefined()
    expect(bad.snapshotToken).toBeUndefined()
  })
  test('the export token is sent only when the export asks for it', () => {
    expect(documentUploadQuery({ ...weeklyDocumentFilters, limit: 100, snapshotToken: 'create' })).toBe('preset=current_week&page=1&limit=100&snapshotToken=create')
  })
})

describe('Documentos del cliente cc-priority-v2', () => {
  for (const [pendingCount, score, points] of [[0, 100, 35], [1, 67, 23.45], [2, 33, 11.55], [3, 0, 0]]) {
    test(`${pendingCount} pendientes preserva los puntos documentales del servidor`, () => {
      const p = { ...priority({ pendingDocuments: { known: true, weight: 0.35, requiredCount: 3, pendingCount, pendingKinds: [], score, points } }), formulaVersion: 'cc-priority-v2' }
      const row = priorityBreakdown(p, false)[0]
      expect(row.points).toBe(points.toLocaleString('es-CL', { maximumFractionDigits: 2 }))
      expect(row.details).toContain(`${pendingCount} de 3 documentos del cliente pendientes`)
      expect(row.details.includes('Documentación del cliente completa')).toBe(pendingCount === 0)
      expect(p.score).toBe(72)
    })
  }
  test('mapea exactamente los tres requisitos sin inferir equivalencias históricas', () => {
    const p = priority({ pendingDocuments: { known: true, score: 0, weight: 0.35, points: 0, requiredCount: 3, pendingCount: 3, pendingKinds: ['cedula-frente', 'cedula-trasera', 'signed-mandate'] } })
    expect(priorityBreakdown(p, false)[0].details).toContain('Faltan: Cédula frontal, Cédula trasera, Mandato firmado')
  })
  test('una respuesta v2 completa no muestra avisos de catálogo inexistente', () => {
    const p = { ...priority(), formulaVersion: 'cc-priority-v2' }
    expect(priorityNotices({ metricsSnapshotId: 'm2' } as any, [{ priority: p }])).toEqual([])
  })
})
