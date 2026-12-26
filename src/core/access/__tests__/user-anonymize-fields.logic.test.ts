import {
  buildLoginAttemptCleanupWhere,
  buildPlayerAnonymizeData,
  buildUserAnonymizeData,
} from '../user-anonymize-fields.logic';

describe('user-anonymize-fields.logic', () => {
  it('anonimiza campos civis de User sem manter e-mail, CPF, clube ou senha', () => {
    const data = buildUserAnonymizeData('u-1');
    expect(data.email).toBe('anonymized_u-1@rkt.internal');
    expect(data.cpf).toBeNull();
    expect(data.club).toBeNull();
    expect(data.isActive).toBe(false);
    expect(data.passwordHash).toBe('ANONYMIZED_u-1');
  });

  it('preserva birthDate de atleta menor ao anonimizar Player', () => {
    const now = new Date('2026-12-26T12:00:00.000Z');
    const minorDob = new Date('2012-05-10T00:00:00.000Z');
    const data = buildPlayerAnonymizeData(minorDob, now);
    expect(data.birthDate).toBeUndefined();
    expect(data.cpfHash).toBeNull();
    expect(data.cpfLast2).toBeNull();
    expect(data.nickname).toBeNull();
    expect(data.poolVisible).toBe(false);
  });

  it('substitui birthDate de adulto por 1900-01-01', () => {
    const now = new Date('2026-12-26T12:00:00.000Z');
    const adultDob = new Date('1990-05-10T00:00:00.000Z');
    const data = buildPlayerAnonymizeData(adultDob, now);
    expect(data.birthDate).toEqual(new Date(1900, 0, 1));
  });

  it('gera filtro de LoginAttempt por hashes de e-mail e CPF e CPF legado', () => {
    const where = buildLoginAttemptCleanupWhere('user@example.com', '123.456.789-01');
    expect(Array.isArray(where.OR)).toBe(true);
    expect((where.OR as unknown[]).length).toBeGreaterThanOrEqual(2);
  });
});
