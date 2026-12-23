/**
 * @jest-environment jsdom
 */
import { act, renderHook } from '@testing-library/react';
import { useInitialCheckoutParams } from '../use-initial-checkout-params';

describe('useInitialCheckoutParams', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/treinador');
  });

  it('lê plano e ciclo compatíveis com allowedTargets', () => {
    window.history.replaceState({}, '', '/treinador?plano=COACH_PRO&ciclo=YEARLY');

    const { result } = renderHook(() => useInitialCheckoutParams(['TREINADOR_PARTICULAR']));

    expect(result.current.initialPlan).toBe('COACH_PRO');
    expect(result.current.initialCycle).toBe('YEARLY');
  });

  it('normaliza plano em minúsculas e ciclo anual em português vindo da LP', () => {
    window.history.replaceState({}, '', '/atleta?plano=atleta_pro&ciclo=anual');

    const { result } = renderHook(() => useInitialCheckoutParams(['ATLETA_INDEPENDENTE']));

    expect(result.current.initialPlan).toBe('ATLETA_PRO');
    expect(result.current.initialCycle).toBe('YEARLY');
  });

  it('rejeita plano fora de allowedTargets', () => {
    window.history.replaceState({}, '', '/gestor?plano=ATLETA_PRO&ciclo=MONTHLY');

    const { result } = renderHook(() => useInitialCheckoutParams(['GESTOR_CT']));

    expect(result.current.initialPlan).toBeNull();
    expect(result.current.initialCycle).toBeNull();
  });

  it('limpa os estados e remove plano e ciclo da URL', () => {
    window.history.replaceState({}, '', '/treinador?plano=COACH_PRO&ciclo=YEARLY&tab=geral');
    const { result } = renderHook(() => useInitialCheckoutParams(['TREINADOR_PARTICULAR']));

    act(() => {
      result.current.clearParams();
    });

    expect(result.current.initialPlan).toBeNull();
    expect(result.current.initialCycle).toBeNull();
    expect(window.location.search).toBe('?tab=geral');
  });
});
