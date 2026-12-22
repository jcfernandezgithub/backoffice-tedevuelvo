import corteCedulaAsset from '@/assets/corte-cedula-legalizada-2026-11.jpg.asset.json'
import corteConservadorDefaultImg from '@/assets/corte-certificado-conservador.jpg'
import corteConservadorAsset from '@/assets/corte-certificado-conservador-2026-11.jpg.asset.json'

// The external production host does not serve Lovable's asset proxy path.
// Keep the same immutable attachment, resolving it through its serving origin.
const CORTE_ASSET_ORIGIN = 'https://backoffice-te-devuelvo.lovable.app'

export const corteCedulaImg = new URL(corteCedulaAsset.url, CORTE_ASSET_ORIGIN).href

// Certificado de vigencia de poderes (Conservador de Bienes Raíces de Santiago).
// La carátula 26438882 (emitida el 23-11-2026) se usa solo en cartas de Falabella;
// las demás instituciones conservan la carátula 26083073 (emitida el 15-09-2026).
const corteConservadorFalabellaImg = new URL(corteConservadorAsset.url, CORTE_ASSET_ORIGIN).href

export function isFalabellaInstitution(institutionId: string | null | undefined): boolean {
  return (institutionId ?? '').toLowerCase().includes('falabella')
}

export function corteConservadorImgFor(institutionId: string | null | undefined): string {
  return isFalabellaInstitution(institutionId) ? corteConservadorFalabellaImg : corteConservadorDefaultImg
}
