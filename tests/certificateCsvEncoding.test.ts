import { expect, test } from 'bun:test'
import { decodeCertificateCsv } from '../src/pages/ProcesosMasivos/services/certificateCsvEncoding'
import { parseCsv } from '../src/pages/ProcesosMasivos/services/certificadoBatchService'

const csv = 'publicId;direccion;comuna;beneficiarioNombre\nSOL-123;Vicuña Mackenna 1194 depto 1412;Ñuñoa;José Muñoz\n'
const bytes = (values: number[]): ArrayBuffer => new Uint8Array(values).buffer

test('conserva ñ, Ñ y tildes en CSV UTF-8 con y sin BOM', () => {
  for (const prefix of ['', '\uFEFF']) {
    const decoded = decodeCertificateCsv(new TextEncoder().encode(prefix + csv).buffer)
    expect(parseCsv(decoded).rows[0]?.direccion).toBe('Vicuña Mackenna 1194 depto 1412')
    expect(parseCsv(decoded).rows[0]?.comuna).toBe('Ñuñoa')
    expect(parseCsv(decoded).rows[0]?.beneficiarioNombre).toBe('José Muñoz')
  }
})

test('reproduce el daño de File.text y conserva la dirección del CSV de Excel Windows-1252', async () => {
  const buffer = bytes(Array.from(csv, char => char.charCodeAt(0)))
  expect(await new Blob([buffer]).text()).toContain('Vicu\uFFFDa')
  const row = parseCsv(decodeCertificateCsv(buffer)).rows[0]
  expect(row?.direccion).toBe('Vicuña Mackenna 1194 depto 1412')
  expect(row?.comuna).toBe('Ñuñoa')
  expect(row?.beneficiarioNombre).toBe('José Muñoz')
})

test('acepta UTF-16 de Excel con BOM en ambos órdenes', () => {
  for (const littleEndian of [true, false]) {
    const values = littleEndian ? [0xff, 0xfe] : [0xfe, 0xff]
    for (const char of csv) {
      const code = char.charCodeAt(0)
      values.push(...(littleEndian ? [code & 255, code >> 8] : [code >> 8, code & 255]))
    }
    expect(parseCsv(decodeCertificateCsv(bytes(values))).rows[0]?.direccion).toBe('Vicuña Mackenna 1194 depto 1412')
  }
})

test('normaliza letras con tilde compuesta para la fuente del PDF', () => {
  expect(decodeCertificateCsv(new TextEncoder().encode('Mun\u0303oz').buffer)).toBe('Muñoz')
})

test('rechaza un archivo que ya guardó el carácter de reemplazo sin inventar letras', () => {
  expect(() => decodeCertificateCsv(new TextEncoder().encode('Vicu\uFFFDa').buffer)).toThrow('caracteres dañados')
})