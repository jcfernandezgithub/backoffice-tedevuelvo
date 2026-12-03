import { expect, test } from 'bun:test'
import { buildCesantiaRow } from '../src/pages/CierreMensual/lib/cesantiaRow'

const refund = {
  id: 'r1',
  publicId: 'PUB-1',
  fullName: 'Juan Pérez',
  rut: '12.345.678-9',
  phone: '912345678',
  email: 'juan@correo.cl',
  institutionId: 'scotiabank',
  createdAt: '2026-11-17T12:00:00.000Z',
  statusHistory: [{ to: 'payment_scheduled', at: '2026-11-17T12:00:00.000Z' }],
  calculationSnapshot: { remainingInstallments: 3, averageInsuredBalance: 100000, birthDate: '1990-01-01' },
} as any

const row = buildCesantiaRow({
  refund,
  form: { creditCode: '65005517612', direccion: 'Los Aromos 123', comuna: 'Maipú', region: 'Metropolitana' },
  folio: 'FOLIO-9',
  ufDelDia: 30000,
})

const columns = Object.keys(row)
const letter = (i: number) => String.fromCharCode(65 + i)

test('Institución bancaria y Número de crédito van después del mail y antes de la dirección', () => {
  const mail = columns.indexOf('Mail_Asegurado*')
  const institucion = columns.indexOf('Institución bancaria')
  const credito = columns.indexOf('Número de crédito')
  const direccion = columns.indexOf('Dirección_Asegurado*')

  expect(mail).toBeGreaterThan(-1)
  expect(institucion).toBe(mail + 1)
  expect(credito).toBe(institucion + 1)
  expect(direccion).toBe(credito + 1)
})

test('quedan en las columnas N y O del archivo', () => {
  expect(letter(columns.indexOf('Institución bancaria'))).toBe('N')
  expect(letter(columns.indexOf('Número de crédito'))).toBe('O')
})

test('conservan los datos de la solicitud y del formulario', () => {
  expect(row['Número de crédito']).toBe('65005517612')
  expect(row['Mail_Asegurado*']).toBe('juan@correo.cl')
  expect(row['Dirección_Asegurado*']).toBe('Los Aromos 123')
})

test('no se repiten las columnas nuevas ni se pierden las anteriores', () => {
  const duplicadas = columns.filter((c, i) => columns.indexOf(c) !== i)
  expect(duplicadas).toEqual([])
  expect(columns).toContain('Certificado*')
  expect(columns).toContain('Tasa')
})
