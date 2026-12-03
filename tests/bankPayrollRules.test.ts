import { expect, test } from 'bun:test'
import { matchAgainstPayroll, parseBankPayroll, isSuccessfulReference, type BankPayroll, type BankPayrollRecord } from '../src/pages/ProcesosMasivos/services/bankPayrollRules'
import { isPayable, type ResolvedRow } from '../src/pages/ProcesosMasivos/services/pagosBatchService'

const rec = (index: number, rut: string, monto: number, referencia: string, detalle = ''): BankPayrollRecord =>
  ({ index, nombre: 'X', rut, banco: '', cuenta: '', estado: referencia, referencia, detalle, monto })
const payroll = (records: BankPayrollRecord[]): BankPayroll =>
  ({ nombreNomina: 'Tx1', fechaPago: '', empresa: '', convenio: '', estadoNomina: '', records })

test('solo la referencia «Pagado» es un pago exitoso', () => {
  expect(isSuccessfulReference('Pagado')).toBe(true)
  expect(isSuccessfulReference('Rechazado en pago')).toBe(false)
  expect(isSuccessfulReference('Pagado parcial')).toBe(false)
})

test('cruza por RUT y monto: pagado, rechazado, monto distinto y ausente', () => {
  const p = payroll([rec(1, '16.142.012-3', 363613, 'Pagado'), rec(2, '14.558.557-0', 615766, 'Rechazado en pago', 'Cuenta no existe'), rec(3, '9.999.999-9', 1000, 'Pagado')])
  const { checks, unmatched } = matchAgainstPayroll([
    { lineNumber: 1, rut: '16142012-3', monto: 363613 },
    { lineNumber: 2, rut: '14.558.557-0', monto: 615766 },
    { lineNumber: 3, rut: '9999999-9', monto: 2000 },
    { lineNumber: 4, rut: '1.111.111-1', monto: 5 },
  ], p)
  expect(checks.get(1)!.status).toBe('paid')
  expect(checks.get(2)!.status).toBe('rejected')
  expect(checks.get(2)!.reason).toContain('Cuenta no existe')
  expect(checks.get(3)!.status).toBe('amount_mismatch')
  expect(checks.get(4)!.status).toBe('not_in_payroll')
  expect(unmatched.map(u => u.index)).toEqual([3])
})

test('un RUT con dos pagos usa cada registro de la nómina una sola vez', () => {
  const p = payroll([rec(1, '10.380.504-K', 281999, 'Pagado'), rec(2, '10.380.504-K', 413654, 'Pagado')])
  const { checks } = matchAgainstPayroll([
    { lineNumber: 1, rut: '10380504-k', monto: 413654 },
    { lineNumber: 2, rut: '10380504-K', monto: 413654 },
  ], p)
  expect(checks.get(1)!.status).toBe('paid')
  expect(checks.get(2)!.status).toBe('amount_mismatch')
})

test('con validación, solo es pagable lo confirmado por el banco; sin validación funciona como antes', () => {
  const base = { lineNumber: 1, refundId: 'a', fullName: '', rut: '', institucion: '', monto: 1, rowStatus: 'ready', reason: '' } as ResolvedRow
  expect(isPayable(base, false)).toBe(true)
  expect(isPayable(base, true)).toBe(false)
  expect(isPayable({ ...base, bankCheck: { status: 'rejected', label: '', reason: '' } }, true)).toBe(false)
  expect(isPayable({ ...base, bankCheck: { status: 'paid', label: '', reason: '' } }, true)).toBe(true)
  expect(isPayable({ ...base, rowStatus: 'wrong_status', bankCheck: { status: 'paid', label: '', reason: '' } }, true)).toBe(false)
})

test('lee filas de varias líneas y se detiene en el total', () => {
  const header = ['NOMBRE', 'RUT', 'MEDIO DE', 'BANCO', 'CUENTA N°', 'ESTADO', 'REFERENCIA', 'DETALLE', 'MONTO']
  const xs = [42, 119, 171, 222, 278, 325, 377, 454, 526]
  const items = [
    { x: 40, y: 629, str: 'Nombre nómina' }, { x: 40, y: 615, str: 'Tx202601202' },
    ...header.map((str, i) => ({ x: xs[i], y: 547, str })),
    { x: 42, y: 515, str: 'Rodrigo Munoz' }, { x: 119, y: 515, str: '14.558.557-0' }, { x: 325, y: 515, str: 'Rechazado en' },
    { x: 377, y: 515, str: 'Rechazado en pago' }, { x: 454, y: 515, str: 'Cuenta no' }, { x: 521, y: 515, str: '$ 615.766' },
    { x: 325, y: 507, str: 'pago' }, { x: 454, y: 507, str: 'existe' },
    { x: 429, y: 137, str: 'Total' }, { x: 503, y: 137, str: '$ 51.370.416' },
  ]
  const p = parseBankPayroll([items])
  expect(p.nombreNomina).toBe('Tx202601202')
  expect(p.records).toHaveLength(1)
  expect(p.records[0]).toMatchObject({ rut: '14.558.557-0', referencia: 'Rechazado en pago', detalle: 'Cuenta no existe', monto: 615766 })
})
