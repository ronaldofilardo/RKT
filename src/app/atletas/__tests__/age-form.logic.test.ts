/**
 * Regras de idade do formulário de atleta:
 *  - idade ESPORTIVA → só o ano (`currentYear - birthYear`);
 *  - maioridade CIVIL → data completa dd/mm/aaaa via `isMinor`.
 *
 * @jest-environment node
 */
import { evaluateAthleteFormAge } from '../age-form.logic';

describe('evaluateAthleteFormAge', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 4)); // 04/12/2026
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('idade esportiva usa apenas o ano, mesmo antes do aniversário', () => {
    // Nascido em 20/12/2008: em 04/12/2026 ainda tem 17 anos para o civil,
    // mas a idade de ranking (que completa 18 no ano) é 18.
    const r = evaluateAthleteFormAge('2008', '12', '20');
    expect(r.sportAge).toBe(18);
    expect(r.isCivilMinor).toBe(true);
    expect(r.hasFullBirthDate).toBe(true);
    expect(r.birthDateIso).toBe('2008-12-20');
  });

  it('data completa que já completou 18 anos encerra a minoridade', () => {
    const r = evaluateAthleteFormAge('2008', '01', '01');
    expect(r.sportAge).toBe(18);
    expect(r.isCivilMinor).toBe(false);
    expect(r.hasFullBirthDate).toBe(true);
  });

  it('com apenas o ano, é potencialmente menor enquanto a idade mínima possible é < 18', () => {
    // sportAge 18 → pode ter 17 (aniversário ainda não ocorreu) → conservador.
    expect(evaluateAthleteFormAge('2008')).toMatchObject({
      sportAge: 18,
      isCivilMinor: true,
      hasFullBirthDate: false,
      birthDateIso: null,
    });
    // sportAge 19 → idade mínima possível é 18 → comprovadamente maior.
    expect(evaluateAthleteFormAge('2007')).toMatchObject({
      sportAge: 19,
      isCivilMinor: false,
      hasFullBirthDate: false,
    });
  });

  it('sem data nenhuma trata como menor (§10.1)', () => {
    expect(evaluateAthleteFormAge('', '', '')).toEqual({
      sportAge: null,
      isCivilMinor: true,
      hasFullBirthDate: false,
      birthDateIso: null,
      decimalAge: null,
    });
  });

  it('rejeita datas inexistentes no calendário sem fabricar uma data válida', () => {
    const r = evaluateAthleteFormAge('2000', '02', '31');
    expect(r.sportAge).toBe(26);
    expect(r.hasFullBirthDate).toBe(false);
    expect(r.birthDateIso).toBeNull();
    expect(r.isCivilMinor).toBe(false); // sportAge 26 → comprovadamente maior
  });

  it('rejeita mês fora de faixa', () => {
    const r = evaluateAthleteFormAge('2000', '13', '15');
    expect(r.hasFullBirthDate).toBe(false);
    expect(r.birthDateIso).toBeNull();
    expect(r.isCivilMinor).toBe(false); // sportAge 26 → comprovadamente maior
  });

  it('ano futuro não vira idade e permanece conservador', () => {
    expect(evaluateAthleteFormAge('2027', '01', '01')).toEqual({
      sportAge: null,
      isCivilMinor: true,
      hasFullBirthDate: true,
      birthDateIso: '2027-01-01',
      decimalAge: null,
    });
  });

  it('idade decimal = (hoje − nascimento) ÷ 365,25 e só existe com data completa', () => {
    // 04/12/2026 − 04/12/2006 = 20 anos exatos → 20,0000…
    expect(evaluateAthleteFormAge('2006', '12', '04').decimalAge).toBeCloseTo(20, 1);
    // 04/12/2026 − 05/12/2006 = 19 anos e 364 dias → 19,997…
    expect(evaluateAthleteFormAge('2006', '12', '05').decimalAge).toBeCloseTo(19.997, 2);
    // Sem dia/mês não há como calcular (nada é fabricado).
    expect(evaluateAthleteFormAge('2006').decimalAge).toBeNull();
  });
});
