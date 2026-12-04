import { describe, expect, test } from 'bun:test';
import { reportsApiClient } from '../src/pages/Operacion/services/reportsApiClient';
import type { RefundRequest, RefundStatus } from '../src/types/refund';

function request(status: RefundStatus): RefundRequest {
  return {
    id: status, publicId: status, status, fullName: 'Prueba', email: '', rut: '',
    institutionId: '', estimatedAmountCLP: 100, currency: 'CLP',
    createdAt: '2026-11-01T12:00:00', updatedAt: '2026-11-17T12:00:00',
    statusHistory: [{ from: null, to: status, at: '2026-11-17T12:00:00' }],
  };
}

describe('Etapas del funnel de devolución', () => {
  test('incluye Documentos pendientes inmediatamente después de En Calificación', () => {
    const steps = reportsApiClient.getFunnelData({}, [request('qualifying'), request('docs_pending'), request('docs_received')]);
    const qualifyingIndex = steps.findIndex(step => step.etapa === 'qualifying');
    expect(steps[qualifyingIndex + 1]?.etapa).toBe('docs_pending');
    expect(steps[qualifyingIndex + 2]?.etapa).toBe('docs_received');
    expect(steps.find(step => step.etapa === 'docs_pending')?.cantidad).toBe(1);
  });
  test('no incluye Aprobadas ni reasigna sus solicitudes a otra etapa', () => {
    const steps = reportsApiClient.getFunnelData({}, [request('approved'), request('paid')]);
    expect(steps.some(step => step.etapa === 'approved')).toBe(false);
    expect(steps.find(step => step.etapa === 'paid')?.cantidad).toBe(1);
    expect(steps.reduce((sum, step) => sum + step.cantidad, 0)).toBe(1);
  });

  test('ubica Sin Simulación y Simuladas antes de En Calificación y cuenta el estado actual', () => {
    const steps = reportsApiClient.getFunnelData({}, [
      request('datos_sin_simulacion'), request('simulated'), request('simulated'), request('qualifying'),
    ]);
    expect(steps.slice(0, 3).map(step => step.etapa)).toEqual([
      'datos_sin_simulacion', 'simulated', 'qualifying',
    ]);
    expect(steps.slice(0, 3).map(step => step.cantidad)).toEqual([1, 2, 1]);
    expect(steps.slice(0, 3).map(step => step.porcentaje)).toEqual([25, 50, 25]);
  });

  test('mantiene el filtro por fecha de transición en las etapas de simulación', () => {
    const previous = request('simulated');
    previous.statusHistory[0].at = '2026-11-16T12:00:00';
    const steps = reportsApiClient.getFunnelData(
      { fechaDesde: '2026-11-17', fechaHasta: '2026-11-17' }, [previous, request('simulated')],
    );
    expect(steps.find(step => step.etapa === 'simulated')?.cantidad).toBe(1);
  });
});