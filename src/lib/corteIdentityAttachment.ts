import corteCedulaAsset from '@/assets/corte-cedula-legalizada-2026-11.jpg.asset.json'
import corteConservadorAsset from '@/assets/corte-certificado-conservador-2026-11.jpg.asset.json'

// The external production host does not serve Lovable's asset proxy path.
// Keep the same immutable attachment, resolving it through its serving origin.
const CORTE_ASSET_ORIGIN = 'https://backoffice-te-devuelvo.lovable.app'

export const corteCedulaImg = new URL(corteCedulaAsset.url, CORTE_ASSET_ORIGIN).href

// Certificado de vigencia de poderes (Conservador de Bienes Raíces de Santiago,
// carátula 26438882, emitido el 23-11-2026). Reemplaza al de carátula 26083073.
export const corteConservadorImg = new URL(corteConservadorAsset.url, CORTE_ASSET_ORIGIN).href