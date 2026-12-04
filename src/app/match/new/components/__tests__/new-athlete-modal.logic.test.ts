import { buildAthletePayload, validateAthleteForm } from '../new-athlete-modal.logic';
import {
  BIRTH_DATE_INCOMPLETE_MESSAGE,
  BIRTH_DATE_REQUIRED_MESSAGE,
} from '@/app/atletas/age-form.logic';
import { initialRankings } from '@/app/atletas/rankingLogic';

describe('new-athlete-modal.logic', () => {
  it('preenche birthYear e birthDate quando data completa fornecida', () => {
    const payload = buildAthletePayload(
      {
        name: 'Rafael',
        gender: 'MALE',
        birthDay: '15',
        birthMonth: '05',
        birthYear: '2008',
        dominance: 'LEFT',
        backhand: 'TWO_HANDED',
      },
      initialRankings(),
    );

    expect(payload.name).toBe('Rafael');
    expect(payload.birthDate).toBe('2008-05-15');
    expect(payload.birthYear).toBe(2008);
  });

  it('monta payload com somente birthYear quando a data está incompleta (a validação é separada)', () => {
    const payload = buildAthletePayload(
      {
        name: 'Carlos',
        gender: 'MALE',
        birthDay: '',
        birthMonth: '',
        birthYear: '2010',
        dominance: '',
        backhand: '',
      },
      initialRankings(),
    );

    expect(payload.name).toBe('Carlos');
    expect(payload.birthDate).toBeUndefined();
    expect(payload.birthYear).toBe(2010);
  });

  it('não fabrica data a partir de ano sem dia/mês', () => {
    const payload = buildAthletePayload(
      {
        name: 'Ana',
        gender: 'FEMALE',
        birthDay: '',
        birthMonth: '',
        birthYear: '1990',
        dominance: '',
        backhand: '',
      },
      initialRankings(),
    );

    expect(payload.birthDate).toBeUndefined();
  });

  it('valida que nome é obrigatório', () => {
    expect(
      validateAthleteForm({
        name: '   ',
        gender: '',
        birthDay: '',
        birthMonth: '',
        birthYear: '',
        dominance: '',
        backhand: '',
      }),
    ).toBe('Nome é obrigatório.');

    expect(
      validateAthleteForm({
        name: 'A',
        gender: '',
        birthDay: '',
        birthMonth: '',
        birthYear: '',
        dominance: '',
        backhand: '',
      }),
    ).toBe('Nome deve ter pelo menos 2 caracteres.');
  });

  describe('data de nascimento completa obrigatória para potenciais menores', () => {
    const base = {
      gender: 'MALE',
      dominance: '',
      backhand: '',
    };
    const currentYear = new Date().getFullYear();

    it('exige a data completa quando nada foi informado (§10.1)', () => {
      expect(
        validateAthleteForm({ ...base, name: 'Novak', birthDay: '', birthMonth: '', birthYear: '' }),
      ).toBe(BIRTH_DATE_REQUIRED_MESSAGE);
    });

    it('exige dia/mês quando só o ano foi informado e o atleta pode ser menor', () => {
      expect(
        validateAthleteForm({
          ...base,
          name: 'João',
          birthDay: '',
          birthMonth: '',
          birthYear: String(currentYear - 18), // idade mínima possível = 17
        }),
      ).toBe(BIRTH_DATE_INCOMPLETE_MESSAGE);
    });

    it('aceita somente o ano quando o atleta é comprovadamente maior', () => {
      expect(
        validateAthleteForm({
          ...base,
          name: 'Maria',
          birthDay: '',
          birthMonth: '',
          birthYear: String(currentYear - 19), // idade mínima possível = 18
        }),
      ).toBeNull();
    });

    it('aceita data completa de maior e de menor (o guardião é cobrado no save)', () => {
      expect(
        validateAthleteForm({ ...base, name: 'Adulto', birthDay: '10', birthMonth: '05', birthYear: '1990' }),
      ).toBeNull();
      expect(
        validateAthleteForm({ ...base, name: 'Menino', birthDay: '10', birthMonth: '05', birthYear: String(currentYear - 10) }),
      ).toBeNull();
    });

    it('não exige data em cadastro avulso', () => {
      expect(
        validateAthleteForm({ ...base, name: 'Visitante', birthDay: '', birthMonth: '', birthYear: '' }, true),
      ).toBeNull();
    });
  });

  it('gera payload mínimo quando isAvulso é true', () => {
    const payload = buildAthletePayload(
      {
        name: '  Visitante  ',
        gender: 'MALE',
        birthDay: '10',
        birthMonth: '02',
        birthYear: '2000',
        dominance: 'RIGHT',
        backhand: 'TWO_HANDED',
      },
      initialRankings(),
      true,
    );

    expect(payload).toEqual({ name: 'Visitante', isAvulso: true });
  });
});

