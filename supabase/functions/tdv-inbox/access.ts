// Permisos del Monitor de correos. La sesión la emite el backend de Te Devuelvo,
// por lo que solo ese backend puede confirmar que el token es auténtico.
export type AccessResult =
  | { ok: true }
  | { ok: false; status: 401 | 403 | 503; code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'AUTH_UNAVAILABLE' }

type Json = Record<string, unknown>
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)

export function decodeClaims(token: string): Json | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    return isObject(claims) ? claims : null
  } catch {
    return null
  }
}

function roleNames(user: Json): string[] {
  const role = user.role
  const names = [
    ...(Array.isArray(user.roles) ? user.roles.map((r) => (isObject(r) ? r.normalizedName ?? r.name : r)) : []),
    isObject(role) ? role.normalizedName ?? role.name : role,
  ]
  return names.filter((n): n is string => typeof n === 'string').map((n) => n.trim().toUpperCase())
}

function pagesOf(user: Json): string[] | null {
  const pages = Array.isArray(user.pages) ? user.pages : isObject(user.role) ? user.role.pages : null
  return Array.isArray(pages) ? pages.filter((p): p is string => typeof p === 'string') : null
}

/** Mismo criterio que la página Operación; los usuarios de alianzas no ven la bandeja corporativa. */
export function canReadInbox(user: Json): boolean {
  if (typeof user.email === 'string' && user.email.trim().toLowerCase() === 'admin@callcenter.cl') return false
  if (user.partnerId || user.partnerUserId) return false
  return (pagesOf(user)?.includes('OPERACION') ?? false) || roleNames(user).includes('ADMIN')
}

export async function authorize(
  authorization: string | null,
  apiBase: string,
  fetcher: typeof fetch,
): Promise<AccessResult> {
  const denied = (status: 401 | 403 | 503, code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'AUTH_UNAVAILABLE'): AccessResult => ({ ok: false, status, code })
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(authorization ?? '')?.[1]
  const claims = token ? decodeClaims(token) : null
  const id = claims?.sub ?? claims?.id ?? claims?.userId
  if (!token || !claims || typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id)) return denied(401, 'UNAUTHORIZED')

  let res: Response
  try {
    res = await fetcher(`${apiBase}/users/${id}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    return denied(503, 'AUTH_UNAVAILABLE')
  }

  if (res.status === 401) return denied(401, 'UNAUTHORIZED')
  if (res.ok) {
    const body = await res.json().catch(() => null)
    const user = isObject(body) ? (isObject(body.data) ? body.data : isObject(body.user) ? body.user : body) : null
    if (!user || String(user.id ?? user._id ?? '') !== id) return denied(503, 'AUTH_UNAVAILABLE')
    if (user.status !== undefined && user.status !== 'active') return denied(403, 'FORBIDDEN')
    // El detalle puede omitir páginas, rol o alianza; el token ya fue validado por el backend.
    const current = {
      ...user,
      email: user.email ?? claims.email,
      pages: pagesOf(user) ?? pagesOf(claims),
      roles: roleNames(user).length ? roleNames(user) : roleNames(claims),
      partnerId: user.partnerId ?? claims.partnerId,
      partnerUserId: user.partnerUserId ?? claims.partnerUserId,
    }
    return canReadInbox(current) ? { ok: true } : denied(403, 'FORBIDDEN')
  }
  // 403: token auténtico, pero sin permiso para leer el directorio de usuarios.
  // Solo en ese caso se confía en las páginas firmadas dentro del token.
  await res.body?.cancel()
  if (res.status === 403) return canReadInbox(claims) ? { ok: true } : denied(403, 'FORBIDDEN')
  return res.status === 404 ? denied(403, 'FORBIDDEN') : denied(503, 'AUTH_UNAVAILABLE')
}
