/**
 * Portões de maioridade civil no modal de edição de atleta:
 *  - `validateAthleteSave` exige data completa (dd/mm/aaaa) + responsável;
 *  - `buildSavePayload` nunca fabrica `01/01` a partir de ano parcial.
 *
 * @jest-environment node
 */
import { buildSavePayload, validateAthleteSave } from '../edit-athlete-modal.submission';
import { evaluateAthleteFormAge } from '../age-form.logic';
import { EMPTY_ATHLETE_FORM, type AthleteForm } from '../types';
import { initialRankings } from '../rankingLogic';

const currentYear = new Date().getFullYear();

function form(overrides: Partial<AthleteForm>): AthleteForm {
  return { ...EMPTY_ATHLETE_FORM, name: 'Atleta Teste', ...overrides };
}

function ageOf(f: AthleteForm) {
  return evaluateAthleteFormAge(f.birthYear, f.birthMonth, f.birthDay);
}

describe('validateAthleteSave', () => {
  it('não bloqueia adultos (mesmo só com o ano)', () => {
    const adult = form({ birthYear: String(currentYear - 30) });
    expect(validateAthleteSave(adult, ageOf(adult))).toBeNull();

    const full = form({ birthDay: '10', birthMonth: '05', birthYear: '1990' });
    expect(validateAthleteSave(full, ageOf(full))).toBeNull();
  });

  it('exige a data completa quando nada foi informado (§10.1)', () => {
    const empty = form({});
    expect(validateAthleteSave(empty, ageOf(empty))).toMatch(/Data de nascimento é obrigatória/);
  });

  it('exige dia/mês quando só o ano foi informado e o atleta pode ser menor', () => {
    const partial = form({ birthYear: String(currentYear - 18) });
    expect(validateAthleteSave(partial, ageOf(partial))).toMatch(/completa \(dd\/mm\/aaaa\)/);
  });

  it('exige o responsável legal para menor com data completa', () => {
    const minor = form({
      birthDay: '10',
      birthMonth: '05',
      birthYear: String(currentYear - 10),
    });
    expect(validateAthleteSave(minor, ageOf(minor))).toMatch(/responsável legal/);

    const withGuardian = form({
      ...minor,
      guardianName: 'Maria Silva',
      guardianCpf: '12345678901',
    });
    expect(validateAthleteSave(withGuardian, ageOf(withGuardian))).toBeNull();
  });
});

describe('buildSavePayload', () => {
  it('envia a data completa normalizada', () => {
    const f = form({ birthDay: '5', birthMonth: '03', birthYear: '2005' });
    expect(buildSavePayload(f, initialRankings()).birthDate).toBe('2005-03-05');
  });

  it('não fabrica 01/01 a partir de ano parcial', () => {
    const f = form({ birthYear: '1990' });
    expect(buildSavePayload(f, initialRankings()).birthDate).toBeUndefined();
  });

  it('não envia datas inexistentes no calendário', () => {
    const f = form({ birthDay: '31', birthMonth: '02', birthYear: '2000' });
    expect(buildSavePayload(f, initialRankings()).birthDate).toBeUndefined();
  });
});
