import { expect, test } from 'bun:test'
import { getCertificateCoverageDates, usesDocsReceivedCoverageStart } from '../src/lib/certificateCoverageDates'
import type { RefundRequest } from '../src/types/refund'

const refund = (institutionId: string) => ({
  institutionId,
  calculationSnapshot: { remainingInstallments: 24 },
  statusHistory: [
    { at: '2026-10-05T15:00:00.000Z', from: 'docs_pending', to: 'docs_received' },
    { at: '2026-11-20T15:00:00.000Z', from: 'docs_received', to: 'submitted' },
  ],
}) as unknown as RefundRequest

test('BCI usa Documentos recibidos en desgravamen y cesantía', () => {
  for (const kind of ['desgravamen', 'cesantia'] as const) {
    expect(getCertificateCoverageDates(refund('bci'), kind)).toEqual({ fechaInicio: '05/10/2026', fechaFin: '05/10/2028' })
    expect(usesDocsReceivedCoverageStart('BANCO BCI', kind)).toBe(true)
  }
})

test('Coopeuch usa Documentos recibidos solo en cesantía', () => {
  expect(getCertificateCoverageDates(refund('Coopeuch'), 'cesantia')).toEqual({ fechaInicio: '05/10/2026', fechaFin: '05/10/2028' })
  expect(getCertificateCoverageDates(refund('Coopeuch'), 'desgravamen')).toEqual({ fechaInicio: '20/11/2026', fechaFin: '20/11/2028' })
})

test('las demás instituciones conservan Ingresada, incluida Lider BCI', () => {
  for (const inst of ['santander', 'Lider BCI', 'financoop']) for (const kind of ['desgravamen', 'cesantia'] as const) {
    expect(usesDocsReceivedCoverageStart(inst, kind)).toBe(false)
    expect(getCertificateCoverageDates(refund(inst), kind).fechaInicio).toBe('20/11/2026')
  }
})

test('toma el cambio más reciente a Documentos recibidos y prioriza las cuotas confirmadas', () => {
  const r = refund('bci')
  r.statusHistory.push({ at: '2026-12-01T15:00:00.000Z', from: 'submitted', to: 'docs_received' } as any)
  ;(r.calculationSnapshot as any).confirmedRemainingInstallments = 12
  expect(getCertificateCoverageDates(r, 'desgravamen')).toEqual({ fechaInicio: '01/12/2026', fechaFin: '01/12/2027' })
})

test('sin cambio a Documentos recibidos no inventa fechas en la excepción', () => {
  const r = refund('bci')
  r.statusHistory = r.statusHistory.filter(h => h.to !== 'docs_received')
  expect(getCertificateCoverageDates(r, 'cesantia')).toEqual({ fechaInicio: '', fechaFin: '' })
})
