import { describe, expect, spyOn, test } from 'bun:test'
import { emptyInboxFilters, filterInbox, formatInboxDate, formatWorkMinutes, GMAIL_LINKS_DISABLED_NOTE, GMAIL_LINKS_ENABLED, inboxAlert, inboxLabel, isInboxOperatingTime, registerNewIds, safeGmailUrl, TDV_INBOX_GMAIL_ACCOUNT, type TdvInboxEmail } from '../src/lib/tdvInbox'
import { createInboxHandler } from '../supabase/functions/tdv-inbox/handler'

const email = (id: string, over: Partial<TdvInboxEmail> = {}): TdvInboxEmail => ({
  id, threadId: null, remitente: 'Banco <a@b.cl>', asunto: 'Renuncia', institucion: 'Banco de Chile', tipoInstitucion: 'BANCO', clasificacion: 'ACUSE_RECIBO',
  numeroRequerimiento: null, revisarContenido: false, tieneExtracto: true, fechaRecepcion: '2026-12-29T20:14:19.000Z', leido: false, minutosSinLeer: 30, prioridad: 'ATENCION', urlGmail: '', ...over,
})
const inbox = (correos: unknown[] = [email('a')], sinLeer = correos.length) => ({ success: true, fechaConsulta: '2026-12-29T20:44:15.898Z', zonaHoraria: 'America/Santiago', indicadores: { sinLeer, recientes: 0, pendientes: 0, atencion: sinLeer, criticos: 0, sinFecha: 0 }, desglose: {}, correos })

const jwt = (claims: object) => `Bearer h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`
const config = { apiBase: 'https://api.test', webhookUrl: 'https://gary-tester.app.n8n.cloud/webhook/te-devuelvo/inbox/v1', headerName: 'X-TDV-Key', headerValue: 'test-value' }
function setup(user: () => Response, hook: () => Response | Promise<Response> = () => Response.json(inbox()), over = {}) {
  const calls: { url: string; headers: Headers; body: unknown }[] = []
  const handle = createInboxHandler(() => ({ ...config, ...over }), (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: new Headers(init.headers), body: init.body })
    return url.startsWith('https://api.test') ? user() : hook()
  }) as unknown as typeof fetch)
  return { handle, webhook: () => calls.filter((c) => c.url.includes('n8n')) }
}
const active = (over = {}) => () => Response.json({ id: 'u1', status: 'active', role: { name: 'OPERADOR', pages: ['OPERACION'] }, ...over })

describe('Acceso al monitor en el servidor', () => {
  test('usuario con Operación recibe los correos usando X-TDV-Key sin Bearer ni body', async () => {
    const { handle, webhook } = setup(active())
    expect((await handle('GET', jwt({ sub: 'u1' }))).status).toBe(200)
    expect(webhook()[0].headers.get('X-TDV-Key')).toBe('test-value')
    expect(webhook()[0].headers.get('Authorization')).toBeNull()
    expect(webhook()[0].body).toBeUndefined()
  })
  test.each([
    ['sin sesión', null, active(), 401],
    ['token rechazado por Te Devuelvo aunque declare ADMIN', jwt({ sub: 'u1', roles: ['ADMIN'], pages: ['OPERACION'] }), () => new Response(null, { status: 401 }), 401],
    ['usuario sin la página Operación', jwt({ sub: 'u1' }), active({ role: { name: 'CALLCENTER', pages: ['GESTION_CALLCENTER'] } }), 403],
    ['permiso revocado aunque el token aún lo incluya', jwt({ sub: 'u1', pages: ['OPERACION'] }), active({ role: { name: 'OPERADOR', pages: [] } }), 403],
    ['usuario inactivo', jwt({ sub: 'u1' }), active({ status: 'inactive' }), 403],
    ['usuario de alianza', jwt({ sub: 'u1', partnerId: 'p1' }), active(), 403],
    ['token auténtico sin Operación', jwt({ sub: 'u1', pages: ['DASHBOARD'] }), () => new Response(null, { status: 403 }), 403],
    ['servicio de sesiones caído', jwt({ sub: 'u1', pages: ['OPERACION'] }), () => new Response(null, { status: 500 }), 503],
  ])('bloquea: %s', async (_name, auth, user, status) => {
    const { handle, webhook } = setup(user)
    expect((await handle('GET', auth)).status).toBe(status)
    expect(webhook()).toHaveLength(0)
  })
  test('operador que no puede leer el directorio usa las páginas firmadas de su token', async () => {
    const { handle } = setup(() => new Response(null, { status: 403 }))
    expect((await handle('GET', jwt({ sub: 'u1', pages: ['OPERACION'] }))).status).toBe(200)
  })
  test('una respuesta reutilizada nunca se entrega a otro usuario sin permiso', async () => {
    let allowed = true
    const { handle } = setup(() => (allowed ? active()() : active({ role: { pages: [] } })()))
    expect((await handle('GET', jwt({ sub: 'u1' }))).status).toBe(200)
    allowed = false
    expect((await handle('GET', jwt({ sub: 'u1' }))).status).toBe(403)
  })
  test('consultas simultáneas ejecutan n8n una sola vez', async () => {
    const { handle, webhook } = setup(active())
    await Promise.all([handle('GET', jwt({ sub: 'u1' })), handle('GET', jwt({ sub: 'u1' }))])
    expect(webhook()).toHaveLength(1)
  })
})

describe('Respuestas de n8n', () => {
  const timeout = () => Promise.reject(new DOMException('t', 'TimeoutError'))
  test.each([
    ['bandeja vacía', () => Response.json(inbox([])), 200, null],
    ['credencial rechazada', () => new Response(null, { status: 403 }), 502, 'INBOX_CREDENTIALS_REJECTED'],
    ['servicio caído', () => new Response(null, { status: 500 }), 502, 'INBOX_UNAVAILABLE'],
    ['tiempo agotado', timeout, 504, 'INBOX_TIMEOUT'],
    ['respuesta incompleta', () => Response.json({ success: true, correos: [] }), 502, 'INBOX_INVALID_RESPONSE'],
    ['success false', () => Response.json({ ...inbox([]), success: false }), 502, 'INBOX_INVALID_RESPONSE'],
    ['contador sin listado', () => Response.json(inbox([], 4)), 502, 'INBOX_INVALID_RESPONSE'],
    ['cuerpo vacío', () => new Response(''), 502, 'INBOX_INVALID_RESPONSE'],
  ])('%s', async (_name, hook, status, code) => {
    const result = await setup(active(), hook).handle('GET', jwt({ sub: 'u1' }))
    expect(result.status).toBe(status)
    expect('error' in result.body ? result.body.error.code : null).toBe(code)
  })
  test('espera a n8n más de 30 segundos, bajo el límite de la función', async () => {
    const spy = spyOn(AbortSignal, 'timeout')
    try {
      await setup(active()).handle('GET', jwt({ sub: 'u1' }))
      const longest = Math.max(...spy.mock.calls.map(([ms]) => ms))
      expect(longest).toBeGreaterThan(60_000)
      expect(longest).toBeLessThan(150_000)
    } finally { spy.mockRestore() }
  })
  test('nunca consulta un destino distinto al productivo', async () => {
    for (const webhookUrl of ['https://otro.test/webhook/x', 'https://gary-tester.app.n8n.cloud/webhook-test/x']) {
      const { handle, webhook } = setup(active(), undefined, { webhookUrl })
      expect((await handle('GET', jwt({ sub: 'u1' }))).status).toBe(503)
      expect(webhook()).toHaveLength(0)
    }
  })
})

describe('Reglas de la bandeja', () => {
  test('horario: lunes a viernes 09:00 a 19:00 inclusive, hora de Chile', () => {
    const at = (iso: string) => isInboxOperatingTime(new Date(iso)) // diciembre: UTC-3
    expect([at('2026-12-29T11:59:00Z'), at('2026-12-29T12:00:00Z'), at('2026-12-29T22:00:00Z'), at('2026-12-29T22:01:00Z')]).toEqual([false, true, true, false])
    expect(at('2026-12-26T15:00:00Z')).toBe(false)
    expect(at('2026-07-01T12:30:00Z')).toBe(false) // invierno UTC-4: 08:30
  })
  test('criticidad del botón', () => {
    const i = { sinLeer: 5, recientes: 1, pendientes: 1, atencion: 1, criticos: 1, sinFecha: 0 }
    expect([inboxAlert(i), inboxAlert({ ...i, criticos: 0 }), inboxAlert({ ...i, criticos: 0, atencion: 0 }), inboxAlert({ ...i, criticos: 0, atencion: 0, pendientes: 0 }), inboxAlert({ ...i, sinLeer: 0 })])
      .toEqual(['critical', 'attention', 'pending', 'recent', 'clear'])
  })
  test('nuevos correos se detectan por ID aunque el total no cambie y no se repiten', () => {
    const seen = new Set<string>()
    registerNewIds(seen, [email('a'), email('b')])
    expect(registerNewIds(seen, [email('b'), email('c')])).toBe(1)
    expect(registerNewIds(seen, [email('a'), email('c')])).toBe(0)
  })
  test('más antiguos primero, sin fecha al final, filtros combinables y búsqueda sin tildes', () => {
    const list = [email('sin', { fechaRecepcion: null }), email('nuevo', { asunto: 'Anulación de póliza' }), email('viejo', { fechaRecepcion: '2026-12-28T12:00:00Z', institucion: null })]
    const ids = (f = {}, sort: 'oldest' | 'newest' = 'oldest') => filterInbox(list, { ...emptyInboxFilters, ...f }, sort).map((e) => e.id)
    expect(ids()).toEqual(['viejo', 'nuevo', 'sin'])
    expect(ids({}, 'newest')).toEqual(['nuevo', 'viejo', 'sin'])
    expect(ids({ search: 'poliza', institution: 'Banco de Chile', from: '2026-12-29' })).toEqual(['nuevo'])
    expect(ids({ institution: 'SIN_IDENTIFICAR' })).toEqual(['viejo'])
  })
  test('solo abre enlaces HTTPS de mail.google.com y fuerza la cuenta de administración', () => {
    const resolved = safeGmailUrl('https://mail.google.com/mail/u/0/#all/1')
    expect(resolved).not.toBeNull()
    const chooser = new URL(resolved!)
    expect(chooser.origin + chooser.pathname).toBe('https://accounts.google.com/AccountChooser')
    expect(chooser.searchParams.get('service')).toBe('mail')
    expect(chooser.searchParams.get('Email')).toBe(TDV_INBOX_GMAIL_ACCOUNT)
    const target = new URL(chooser.searchParams.get('continue')!)
    expect(target.origin + target.pathname).toBe('https://mail.google.com/mail/')
    expect(target.searchParams.get('authuser')).toBe(TDV_INBOX_GMAIL_ACCOUNT)
    expect(target.hash).toBe('#all/1')
    for (const url of ['http://mail.google.com/', 'https://mail.google.com.evil.cl/', 'https://x@mail.google.com/', 'javascript:alert(1)', '']) expect(safeGmailUrl(url)).toBeNull()
  })
  test('los enlaces a Gmail aparecen bloqueados por ahora', () => {
    expect(GMAIL_LINKS_ENABLED).toBe(false)
    expect(GMAIL_LINKS_DISABLED_NOTE).toContain('deshabilitado')
    expect(GMAIL_LINKS_DISABLED_NOTE).toContain(TDV_INBOX_GMAIL_ACCOUNT)
  })
  test('textos y formatos chilenos', () => {
    expect(inboxLabel('NUEVO_TIPO_X')).toBe('Nuevo tipo x')
    expect(formatWorkMinutes(85)).toBe('1 h 25 min')
    expect(formatInboxDate('2026-12-29T20:44:15Z', ' a las ')).toBe('29 dic 2026 a las 17:44')
  })
})
