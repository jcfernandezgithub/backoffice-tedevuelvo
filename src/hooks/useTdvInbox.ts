import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/state/AuthContext'
import { canSeeInbox, isInboxOperatingTime, registerNewIds, TDV_INBOX_INTERVAL_MS, TDV_INBOX_QUERY_KEY } from '@/lib/tdvInbox'
import { loadTdvInbox, TdvInboxError } from '@/services/tdvInboxApi'

const isDenied = (error: unknown) => error instanceof TdvInboxError && error.status === 403

/** Única fuente del monitor. Solo consulta sola en horario operacional y con la pestaña visible. */
export function useTdvInbox(onNewEmails: (count: number) => void) {
  const { user } = useAuth()
  const client = useQueryClient()
  const scope = JSON.stringify([user?.id, user?.rol, user?.roles, user?.pages])
  const [operating, setOperating] = useState(() => isInboxOperatingTime())
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')

  useEffect(() => {
    const sync = () => {
      setOperating(isInboxOperatingTime())
      setVisible(document.visibilityState === 'visible')
    }
    const timer = window.setInterval(sync, 30_000)
    document.addEventListener('visibilitychange', sync)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', sync) }
  }, [])

  const allowed = canSeeInbox(user)
  const query = useQuery({
    queryKey: [TDV_INBOX_QUERY_KEY, scope],
    queryFn: ({ signal }) => loadTdvInbox(signal),
    enabled: allowed && operating && visible,
    staleTime: TDV_INBOX_INTERVAL_MS,
    gcTime: 30 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchIntervalInBackground: false,
    refetchInterval: ({ state }) => {
      if (isDenied(state.error) || !isInboxOperatingTime()) return false
      const last = Math.max(state.dataUpdatedAt, state.errorUpdatedAt)
      return last ? Math.max(1_000, last + TDV_INBOX_INTERVAL_MS - Date.now()) : TDV_INBOX_INTERVAL_MS
    },
  })
  const { data, dataUpdatedAt, refetch } = query
  const denied = isDenied(query.error)

  const seen = useRef<{ scope: string; ids: Set<string> } | null>(null)
  const manual = useRef(false)
  const notify = useRef(onNewEmails)
  notify.current = onNewEmails
  useEffect(() => {
    if (!data) return
    const first = seen.current?.scope !== scope
    if (first) seen.current = { scope, ids: new Set() }
    const count = registerNewIds(seen.current!.ids, data.correos)
    if (!first && !manual.current && count > 0) notify.current(count)
    manual.current = false
  }, [data, dataUpdatedAt, scope])

  useEffect(() => {
    // Acceso revocado: no conservar correos en memoria.
    if (denied) client.getQueryCache().find({ queryKey: [TDV_INBOX_QUERY_KEY, scope] })?.setState({ data: undefined })
  }, [denied, client, scope])

  const refresh = useCallback(async () => {
    manual.current = true
    const result = await refetch({ cancelRefetch: false })
    if (result.isError) manual.current = false
  }, [refetch])

  return {
    allowed: allowed && !denied, data, error: query.error, updatedAt: dataUpdatedAt,
    fetching: query.isFetching, loading: query.isFetching && !data, operating, refresh,
  }
}
export type TdvInboxState = ReturnType<typeof useTdvInbox>
