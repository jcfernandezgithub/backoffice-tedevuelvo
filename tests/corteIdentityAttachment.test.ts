import { expect, test } from 'bun:test'
import { corteCedulaImg, corteConservadorImgFor, isFalabellaInstitution } from '../src/lib/corteIdentityAttachment'
import cedulaAsset from '../src/assets/corte-cedula-legalizada-2026-11.jpg.asset.json'
import conservadorAsset from '../src/assets/corte-certificado-conservador-2026-11.jpg.asset.json'

test('external production resolves the shared identity image through its serving origin', () => {
  const url = new URL(corteCedulaImg, 'https://backoffice.info-tedevuelvo.cl')
  expect(url.origin).toBe('https://backoffice-te-devuelvo.lovable.app')
  expect(url.pathname).toBe(cedulaAsset.url)
})

test('Falabella letters attach the November 2026 certificate (carátula 26438882)', () => {
  for (const id of ['falabella', 'Falabella', 'BANCO FALABELLA']) {
    const url = new URL(corteConservadorImgFor(id), 'https://backoffice.info-tedevuelvo.cl')
    expect(url.origin).toBe('https://backoffice-te-devuelvo.lovable.app')
    expect(url.pathname).toBe(conservadorAsset.url)
  }
  expect(conservadorAsset.original_filename).toBe('corte-certificado-conservador-2026-11.jpg')
})

test('every other institution keeps the previous certificate', () => {
  for (const id of ['santander', 'tanner', 'bci', 'scotiabank', '', null, undefined]) {
    expect(isFalabellaInstitution(id)).toBe(false)
    expect(corteConservadorImgFor(id)).not.toContain(conservadorAsset.url)
    expect(corteConservadorImgFor(id)).toContain('corte-certificado-conservador')
  }
})

test('mass letters carry the same three annexes for every bank, with the Falabella certificate only for Falabella', async () => {
  const { corteAnnexesFor } = await import('../src/pages/ProcesosMasivos/services/corteBatchService')
  const falabella = corteAnnexesFor('falabella')
  const other = corteAnnexesFor('bci')
  expect(falabella.map(a => a.label)).toEqual(['Cédula de Identidad Legalizada', 'Certificado Notarial', 'Certificado Conservador de Bienes Raíces'])
  expect(other.map(a => a.label)).toEqual(falabella.map(a => a.label))
  expect(falabella[2].src).toBe(corteConservadorImgFor('falabella'))
  expect(other[2].src).toBe(corteConservadorImgFor('bci'))
  expect(other[2].src).not.toBe(falabella[2].src)
})
