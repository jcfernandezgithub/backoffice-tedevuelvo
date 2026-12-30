type Json = Record<string, unknown>
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)
const count = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0
const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null)

function counts(v: unknown): Record<string, number> {
  return isObject(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => count(e[1]))) : {}
}

/** Devuelve solo los campos del contrato, o null cuando la respuesta está incompleta. */
export function parseInbox(body: unknown) {
  if (!isObject(body) || body.success !== true || !isObject(body.indicadores) || !Array.isArray(body.correos)) return null
  const i = body.indicadores
  const keys = ['sinLeer', 'recientes', 'pendientes', 'atencion', 'criticos'] as const
  if (!keys.every((k) => count(i[k])) || (i.sinFecha != null && !count(i.sinFecha))) return null
  if (!body.correos.every((c) => isObject(c) && text(c.id))) return null
  if ((i.sinLeer as number) > 0 && body.correos.length === 0) return null
  const d = isObject(body.desglose) ? body.desglose : {}
  return {
    success: true as const,
    fechaConsulta: text(body.fechaConsulta),
    zonaHoraria: text(body.zonaHoraria) ?? 'America/Santiago',
    indicadores: {
      sinLeer: i.sinLeer, recientes: i.recientes, pendientes: i.pendientes,
      atencion: i.atencion, criticos: i.criticos, sinFecha: i.sinFecha ?? 0,
    },
    desglose: {
      porInstitucion: counts(d.porInstitucion), porClasificacion: counts(d.porClasificacion),
      sinExtracto: count(d.sinExtracto) ? d.sinExtracto : 0,
      conReferencia: count(d.conReferencia) ? d.conReferencia : 0,
      paraRevisar: count(d.paraRevisar) ? d.paraRevisar : 0,
    },
    correos: (body.correos as Json[]).map((c) => ({
      id: text(c.id), threadId: text(c.threadId),
      remitente: text(c.remitente) ?? '', asunto: text(c.asunto) ?? '',
      institucion: text(c.institucion), tipoInstitucion: text(c.tipoInstitucion),
      clasificacion: text(c.clasificacion) ?? 'OTRO', numeroRequerimiento: text(c.numeroRequerimiento),
      revisarContenido: c.revisarContenido === true, tieneExtracto: c.tieneExtracto === true,
      fechaRecepcion: text(c.fechaRecepcion), leido: c.leido === true,
      minutosSinLeer: typeof c.minutosSinLeer === 'number' && c.minutosSinLeer >= 0 ? c.minutosSinLeer : null,
      prioridad: text(c.prioridad) ?? 'SIN_FECHA', urlGmail: text(c.urlGmail) ?? '',
    })),
  }
}
export type InboxPayload = NonNullable<ReturnType<typeof parseInbox>>
