/**
 * @jest-environment jsdom
 */
import { renderHook } from '@testing-library/react';
import { useAge } from '../useAge';

/**
 * `useAge` devolve a idade ESPORTIVA — sempre `currentYear - birthYear`,
 * sem subtrair um ano antes do aniversário. A maioridade civil é coberta
 * por `age-form.logic.test.ts`.
 */
describe('useAge', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 6, 23)); // 23/07/2026
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('usa somente o ano de nascimento (não subtrai antes do aniversário)', () => {
    expect(renderHook(() => useAge('2000', '07', '22')).result.current).toBe(26);
    // 24/07/2000 ainda não fez aniversário em 23/07/2026, mas a idade
    // esportiva continua 26 — é isso que classifica em ranking.
    expect(renderHook(() => useAge('2000', '07', '24')).result.current).toBe(26);
  });

  it('ignora mês/dia inválidos e segue calculando pelo ano', () => {
    expect(renderHook(() => useAge('2000', '13', '15')).result.current).toBe(26);
    expect(renderHook(() => useAge('2000', '02', '31')).result.current).toBe(26);
  });

  it('returns null for future dates', () => {
    const { result } = renderHook(() => useAge('2027', '01', '01'));
    expect(result.current).toBeNull();
  });

  it('returns null for missing inputs', () => {
    const { result } = renderHook(() => useAge('', '', ''));
    expect(result.current).toBeNull();
  });

  it('calculates age correctly when only birthYear is provided', () => {
    const { result } = renderHook(() => useAge('2010'));
    expect(result.current).toBe(16);
  });

  it('calculates age correctly when only birthYear is provided with empty month and day', () => {
    const { result } = renderHook(() => useAge('2006', '', ''));
    expect(result.current).toBe(20);
  });
});
