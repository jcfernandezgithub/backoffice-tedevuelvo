import type { Usuario } from '@/types/domain'

/** Presentation only: document APIs retain server-side authorization. */
export function showCallCenterDocumentButtons(user: Usuario | null): boolean {
  return user?.rol === 'CALLCENTER' || user?.rol === 'ADMIN'
}