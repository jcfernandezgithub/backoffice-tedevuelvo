import type { RefundStatus } from '@/types/refund';

// Shared by the current-state counts and the interactive funnel.
export const FUNNEL_STAGES: { etapa: RefundStatus; label: string }[] = [
  { etapa: 'datos_sin_simulacion', label: 'Sin Simulación' },
  { etapa: 'simulated', label: 'Simuladas' },
  { etapa: 'qualifying', label: 'En Calificación' },
  { etapa: 'docs_pending', label: 'Documentos pendientes' },
  { etapa: 'docs_received', label: 'Docs Recibidos' },
  { etapa: 'submitted', label: 'Ingresadas' },
  { etapa: 'payment_scheduled', label: 'Pago Programado' },
  { etapa: 'paid', label: 'Pagadas' },
];

export const FUNNEL_EXIT = { etapa: 'rejected', label: 'Rechazadas' } as const;