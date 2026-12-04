// Call Center Detail - Usa RefundDetail con navegación a /gestion-callcenter
import RefundDetail from '@/pages/Refunds/Detail'
import { useAuth } from '@/state/AuthContext'
import { showCallCenterDocumentButtons } from '@/lib/callCenterDocumentButtons'

export default function CallCenterDetail() {
  const { user } = useAuth()
  return <RefundDetail backUrl="/gestion-callcenter" showDocumentButtons={showCallCenterDocumentButtons(user)} contextLabel="Vista Call Center" />
}
