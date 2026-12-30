import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createInboxHandler } from './handler.ts'

const handle = createInboxHandler(() => ({
  apiBase: 'https://tedevuelvo-app-be.onrender.com/api/v1',
  webhookUrl: Deno.env.get('TDV_INBOX_WEBHOOK_URL'),
  headerName: Deno.env.get('TDV_INBOX_HEADER_NAME'),
  headerValue: Deno.env.get('TDV_INBOX_HEADER_VALUE'),
}))

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const { status, body } = await handle(req.method, req.headers.get('Authorization'))
  // Solo el código: nunca datos de correos, usuarios ni credenciales.
  if ('error' in body) console.warn(`tdv-inbox ${status} ${body.error.code}`)
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
})
