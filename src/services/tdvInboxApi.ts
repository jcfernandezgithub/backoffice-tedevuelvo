import { authenticatedFetch } from './apiClient'
import type { TdvInboxResponse } from '@/lib/tdvInbox'

export class TdvInboxError extends Error {
  constructor(public status: number, public code: string) { super('No pudimos actualizar los correos.') }
}

/** Consulta el intermediario del servidor; la clave de n8n nunca llega al navegador. */
export async function loadTdvInbox(signal?: AbortSignal): Promise<TdvInboxResponse> {
  const res = await authenticatedFetch('/tdv-inbox', {
    signal, cache: 'no-store', headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
  }, `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new TdvInboxError(res.status, body?.error?.code ?? 'INBOX_UNAVAILABLE')
  if (body?.success !== true || !body.indicadores || !Array.isArray(body.correos)) throw new TdvInboxError(502, 'INBOX_INVALID_RESPONSE')
  return body
}
