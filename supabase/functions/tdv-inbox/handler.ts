import { authorize } from './access.ts'
import { parseInbox, type InboxPayload } from './contract.ts'

export interface InboxConfig { apiBase: string; webhookUrl?: string; headerName?: string; headerValue?: string }
export interface InboxResult { status: number; body: InboxPayload | { error: { code: string } } }

const WEBHOOK_ORIGIN = 'https://gary-tester.app.n8n.cloud'
// Solo agrupa consultas simultáneas o inmediatas de la misma instancia; no es una caché compartida.
const REUSE_MS = 15_000
// n8n supera con frecuencia los 30 s; se mantiene bajo el límite de 150 s de la función.
const WEBHOOK_TIMEOUT_MS = 120_000

const fail = (status: number, code: string): InboxResult => ({ status, body: { error: { code } } })

export function createInboxHandler(config: () => InboxConfig, fetcher: typeof fetch = fetch) {
  let pending: Promise<InboxResult> | null = null
  let last: { at: number; result: InboxResult } | null = null

  async function load(): Promise<InboxResult> {
    const { webhookUrl, headerName, headerValue } = config()
    if (!webhookUrl || !headerName || !headerValue) return fail(503, 'INBOX_NOT_CONFIGURED')
    let url: URL
    try { url = new URL(webhookUrl) } catch { return fail(503, 'INBOX_NOT_CONFIGURED') }
    if (url.origin !== WEBHOOK_ORIGIN || !url.pathname.startsWith('/webhook/')) return fail(503, 'INBOX_NOT_CONFIGURED')
    try {
      const res = await fetcher(url.href, {
        method: 'GET', redirect: 'error',
        headers: { [headerName]: headerValue, Accept: 'application/json' },
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      })
      if (!res.ok) {
        await res.body?.cancel()
        return fail(502, [401, 403].includes(res.status) ? 'INBOX_CREDENTIALS_REJECTED' : 'INBOX_UNAVAILABLE')
      }
      const data = parseInbox(await res.json().catch((e) => { if (e?.name === 'TimeoutError') throw e; return null }))
      return data ? { status: 200, body: data } : fail(502, 'INBOX_INVALID_RESPONSE')
    } catch (e) {
      return (e as Error)?.name === 'TimeoutError' ? fail(504, 'INBOX_TIMEOUT') : fail(502, 'INBOX_UNAVAILABLE')
    }
  }

  return async function handle(method: string, authorization: string | null): Promise<InboxResult> {
    if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED')
    const access = await authorize(authorization, config().apiBase, fetcher)
    if (access.ok === false) return fail(access.status, access.code)
    if (last && Date.now() - last.at < REUSE_MS) return last.result
    last = null
    pending ??= load().then((result) => {
      if (result.status === 200) last = { at: Date.now(), result }
      return result
    }).finally(() => { pending = null })
    return pending
  }
}
