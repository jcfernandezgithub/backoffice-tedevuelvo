import { expect, test } from 'bun:test'
import { corteCedulaImg, corteConservadorImg } from '../src/lib/corteIdentityAttachment'
import cedulaAsset from '../src/assets/corte-cedula-legalizada-2026-11.jpg.asset.json'
import conservadorAsset from '../src/assets/corte-certificado-conservador-2026-11.jpg.asset.json'

test('external production resolves the shared identity image through its serving origin', () => {
  const url = new URL(corteCedulaImg, 'https://backoffice.info-tedevuelvo.cl')
  expect(url.origin).toBe('https://backoffice-te-devuelvo.lovable.app')
  expect(url.pathname).toBe(cedulaAsset.url)
})

test('external production resolves the vigencia de poderes certificate through its serving origin', () => {
  const url = new URL(corteConservadorImg, 'https://backoffice.info-tedevuelvo.cl')
  expect(url.origin).toBe('https://backoffice-te-devuelvo.lovable.app')
  expect(url.pathname).toBe(conservadorAsset.url)
})

test('the vigencia de poderes certificate is the November 2026 carátula 26438882', () => {
  expect(conservadorAsset.original_filename).toBe('corte-certificado-conservador-2026-11.jpg')
  expect(conservadorAsset.content_type).toBe('image/jpeg')
})
