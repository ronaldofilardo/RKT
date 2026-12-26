import { checkLoginClosureGuard } from '../login-closure-guard.logic';
import type { AuthUser } from '../authenticate-select.logic';

jest.mock('@/core/access/user-anonymize.logic', () => ({
  anonymizeUserAndPlayer: jest.fn().mockResolvedValue({ userId: 'u-1', thirdPartyMatchesCount: 0 }),
}));

const baseUser: AuthUser = {
  id: 'u-1',
  name: 'Teste',
  email: 't@example.com',
  cpf: null,
  passwordHash: 'hash',
  role: 'ANNOTATOR',
  isActive: true,
  mustChangePassword: false,
  sessionVersion: 0,
  onboardedAt: null,
  deletionRequestedAt: null,
  deletionScheduledFor: null,
  athleteProfile: null,
};

describe('checkLoginClosureGuard', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  it('permite login normal para conta ativa sem pendências', async () => {
    expect(await checkLoginClosureGuard(baseUser, now)).toEqual({
      blocked: false,
      inClosureGrace: false,
    });
  });

  it('sinaliza carência quando deletionScheduledFor está no futuro', async () => {
    const user: AuthUser = {
      ...baseUser,
      deletionRequestedAt: now,
      deletionScheduledFor: new Date('2027-01-02T12:00:00.000Z'),
    };
    expect(await checkLoginClosureGuard(user, now)).toEqual({
      blocked: false,
      inClosureGrace: true,
    });
  });

  it('bloqueia menor com guardianGate AGUARDANDO_RESPONSAVEL', async () => {
    const user: AuthUser = {
      ...baseUser,
      athleteProfile: {
        id: 'p-1',
        birthDate: new Date('2012-01-01T00:00:00.000Z'),
        guardianGate: 'AGUARDANDO_RESPONSAVEL',
      },
    };
    const res = await checkLoginClosureGuard(user, now);
    expect(res.blocked).toBe(true);
  });

  it('bloqueia e anonimiza lazy quando carência de 7 dias já venceu', async () => {
    const user: AuthUser = {
      ...baseUser,
      deletionRequestedAt: new Date('2026-12-10T12:00:00.000Z'),
      deletionScheduledFor: new Date('2026-12-17T12:00:00.000Z'),
    };
    const res = await checkLoginClosureGuard(user, now);
    expect(res.blocked).toBe(true);
  });
});
