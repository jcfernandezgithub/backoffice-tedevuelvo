import { afterEach, expect, spyOn, test } from 'bun:test'
import { refundAdminApi } from '../src/services/refundAdminApi'
import { buildExampleCsv, parseCsv, processSingleRow, buildSummaryCsv, resolveCertificateSex } from '../src/pages/ProcesosMasivos/services/certificadoBatchService'
import type { RefundRequest } from '../src/types/refund'
import * as cesantiaPdf from '../src/pages/Refunds/components/pdfGenerators/cesantiaPdfGenerator'

const spies: { mockRestore: () => void }[] = []
afterEach(() => spies.splice(0).forEach(spy => spy.mockRestore()))

function rowWithoutOperation() {
  const row = parseCsv(buildExampleCsv()).rows[0]
  if (!row) throw new Error('Falta fila de ejemplo')
  return { ...row, nroOperacion: '' }
}

test('solo publicId es obligatorio y todas las columnas omitidas quedan vacías', () => {
  const parsed = parseCsv('publicId\nSOL-123\n')
  expect(parsed.error).toBeUndefined()
  expect(parsed.rows).toHaveLength(1)
  expect(parsed.rows[0]).toEqual({
    lineNumber: 2, publicId: 'SOL-123', nroOperacion: '', saldoInsoluto: '',
    fechaInicioCobertura: '', fechaFinCobertura: '', direccion: '', numero: '',
    depto: '', ciudad: '', comuna: '', celular: '', sexo: '', autorizaEmail: '',
    beneficiarioNombre: '', beneficiarioRut: '',
  })
})

test('acepta el formato del archivo reportado con dirección, ciudad y comuna separados por punto y coma', () => {
  const parsed = parseCsv('publicId;direccion;ciudad;comuna\nSOL-123;Calle Prueba 123;Metropolitana;Cerro Navia\n')
  expect(parsed.error).toBeUndefined()
  expect(parsed.rows).toHaveLength(1)
  expect(parsed.rows[0]?.publicId).toBe('SOL-123')
  expect(parsed.rows[0]?.direccion).toBe('Calle Prueba 123')
  expect(parsed.rows[0]?.ciudad).toBe('Metropolitana')
  expect(parsed.rows[0]?.comuna).toBe('Cerro Navia')
  expect(parsed.rows[0]?.nroOperacion).toBe('')
})

test('sigue rechazando archivos sin columna publicId', () => {
  const parsed = parseCsv('direccion;ciudad\nCalle Prueba 123;Santiago\n')
  expect(parsed.rows).toEqual([])
  expect(parsed.error).toBeDefined()
})

test('acepta omitir la columna nroOperacion sin desplazar las otras columnas', () => {
  const csv = buildExampleCsv().trim().split('\n').map(line => {
    const columns = line.split(',')
    columns.splice(1, 1)
    return columns.join(',')
  }).join('\n')
  const parsed = parseCsv(csv)
  expect(parsed.error).toBeUndefined()
  expect(parsed.rows[0]?.nroOperacion).toBe('')
  expect(parsed.rows[0]?.saldoInsoluto).toBe('5000000')
  expect(parsed.rows[0]?.direccion).toBe('Av. Providencia')
})

test('acepta la celda vacía de número de operación', () => {
  const parsed = parseCsv(buildExampleCsv())
  expect(parsed.error).toBeUndefined()
  expect(parsed.rows[0]?.nroOperacion).toBe('')
})

test('usa el número de operación guardado y lo incluye en resultados y resumen', async () => {
  const get = spyOn(refundAdminApi, 'getById').mockResolvedValue({
    status: 'submitted', calculationSnapshot: { nroCredito: '001234567' },
  } as RefundRequest)
  spies.push(get)
  const result = await processSingleRow(rowWithoutOperation())
  expect(get).toHaveBeenCalledWith('abc-1234-5678')
  expect(result.nroOperacion).toBe('001234567')
  expect(result.reason).toBe('Mandato no firmado')
  expect(buildSummaryCsv([result])).toContain(',001234567,')
})

test('conserva el número de operación informado en el CSV', async () => {
  spies.push(spyOn(refundAdminApi, 'getById').mockResolvedValue({
    status: 'submitted', calculationSnapshot: { nroCredito: 'GUARDADO-1' },
  } as RefundRequest))
  const result = await processSingleRow({ ...rowWithoutOperation(), nroOperacion: 'CSV-2' })
  expect(result.nroOperacion).toBe('CSV-2')
})

test('omite la fila antes de asignar folio cuando falta en ambas fuentes', async () => {
  const get = spyOn(refundAdminApi, 'getById').mockResolvedValue({ calculationSnapshot: {} } as RefundRequest)
  const folio = spyOn(refundAdminApi, 'assignFolio')
  spies.push(get, folio)
  const result = await processSingleRow(rowWithoutOperation())
  expect(result.status).toBe('skipped')
  expect(result.nroOperacion).toBe('')
  expect(folio).not.toHaveBeenCalled()
})

test('genera y sube el certificado con el número de operación recuperado de la solicitud', async () => {
  const refund = {
    publicId: 'abc-1234-5678', status: 'submitted', hasSignedPdf: true,
    calculationSnapshot: { nroCredito: '001234567', tipoSeguro: 'cesantia', confirmedRemainingInstallments: 12 },
    statusHistory: [],
  } as unknown as RefundRequest
  const get = spyOn(refundAdminApi, 'getById').mockResolvedValue(refund)
  const docs = spyOn(refundAdminApi, 'listDocs').mockResolvedValue([])
  const folio = spyOn(refundAdminApi, 'assignFolio').mockResolvedValue({ nroFolio: 'F-123' } as any)
  const pdf = spyOn(cesantiaPdf, 'buildCesantiaPdf').mockResolvedValue({ blob: new Blob(['PDF']) } as any)
  const upload = spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }))
  spies.push(get, docs, folio, pdf, upload)
  const result = await processSingleRow(rowWithoutOperation())
  expect(result.status).toBe('success')
  expect(result.nroOperacion).toBe('001234567')
  expect(pdf).toHaveBeenCalledTimes(1)
  expect(pdf.mock.calls[0]?.[1].nroOperacion).toBe('001234567')
  expect(refund.calculationSnapshot.nroCredito).toBe('001234567')
  expect(upload).toHaveBeenCalledTimes(1)
  expect(buildSummaryCsv([result])).toContain(',001234567,')
})

test('usa el sexo guardado antes del CSV', () => {
  const refund = { sexo: 'F', calculationSnapshot: { sexo: 'M' } } as RefundRequest
  expect(resolveCertificateSex(refund, 'M')).toBe('F')
})

test('recupera el sexo del snapshot cuando no está en los datos personales', () => {
  expect(resolveCertificateSex({ calculationSnapshot: { sexo: 'MUJ' } } as RefundRequest, '')).toBe('F')
  expect(resolveCertificateSex({ sexo: 'VAR' } as RefundRequest, '')).toBe('M')
})

test('acepta M o F del CSV solo si no hay un sexo válido guardado', () => {
  expect(resolveCertificateSex({} as RefundRequest, ' f ')).toBe('F')
  expect(resolveCertificateSex({ sexo: 'desconocido' } as RefundRequest, 'M')).toBe('M')
  expect(resolveCertificateSex({} as RefundRequest, 'desconocido')).toBe('')
})

for (const tipoSeguro of ['desgravamen', 'cesantia']) {
  test(`no asigna folio ni genera ${tipoSeguro} cuando falta sexo en ambas fuentes`, async () => {
    const get = spyOn(refundAdminApi, 'getById').mockResolvedValue({
      status: 'submitted', hasSignedPdf: true,
      calculationSnapshot: { nroCredito: 'OP-1', tipoSeguro, confirmedRemainingInstallments: 12 },
    } as RefundRequest)
    const folio = spyOn(refundAdminApi, 'assignFolio')
    const pdf = spyOn(cesantiaPdf, 'buildCesantiaPdf')
    const upload = spyOn(globalThis, 'fetch')
    spies.push(get, folio, pdf, upload)
    const result = await processSingleRow({ ...rowWithoutOperation(), sexo: '' })
    expect(result.status).toBe('skipped')
    expect(result.pdfBlob).toBeUndefined()
    expect(result.publicId).toBe('abc-1234-5678')
    expect(folio).not.toHaveBeenCalled()
    expect(pdf).not.toHaveBeenCalled()
    expect(upload).not.toHaveBeenCalled()
  })
}

test('la solicitud con sexo guardado y CSV sin sexo continúa con las demás validaciones', async () => {
  spies.push(spyOn(refundAdminApi, 'getById').mockResolvedValue({
    status: 'submitted', sexo: 'F', calculationSnapshot: { nroCredito: 'OP-1' },
  } as RefundRequest))
  const result = await processSingleRow({ ...rowWithoutOperation(), sexo: '' })
  expect(result.reason).toBe('Mandato no firmado')
})