import { buildRawFinancialUserData } from '../users-financial-resolver';
import { mapUserFinancialStatus } from '../users-financial-mapper';
import type { ActiveExemptionBadgeInfo } from '../users-financial-exemptions.logic';
import type { FinancialUserQueryRow } from '../users-financial-types';

function makeUser(overrides: Partial<FinancialUserQueryRow> = {}): FinancialUserQueryRow {
  return {
    id: 'u1', name: 'Usuário', email: 'u@test.com', cpf: null, role: 'ANNOTATOR',
    canOperate: true, isActive: true, billingExempt: false, createdAt: new Date('2026-01-01'),
    memberships: [], coachAthleteLinks: [], athleteProfile: null,
    guardianLinks: [], spectatingMatches: [], subscriptions: [],
    ...overrides,
  };
}

describe('users-financial inherited coverage & Desvinculo fix', () => {
  it('Maria Jordania herda Família (Isento) de Jordan Air e oculta botão de isenção', () => {
    const holder = makeUser({ id: 'u-jordan', name: 'Jordan Air', guardianLinks: [{ id: 'gl1' }] });
    const maria = makeUser({
      id: 'u-maria', name: 'Maria Jordania', email: 'jordania@rkt.com',
      athleteProfile: {
        id: 'p-maria', coachAthleteLinks: [], playerCts: [],
        guardianLinks: [{ guardianUserId: 'u-jordan', guardian: { id: 'u-jordan', name: 'Jordan Air' } }],
      },
    });
    const exMap = new Map<string, ActiveExemptionBadgeInfo>([
      ['USER:u-jordan', { accessSummary: 'Prazo (60d) E 0/20 jogos', discountSummary: null, exemptionExpired: false, grantedPlanTier: 'FAMILY' }],
    ]);
    const usersById = new Map([[holder.id, holder], [maria.id, maria]]);

    const mapped = mapUserFinancialStatus(buildRawFinancialUserData(maria, 2, exMap, usersById));

    expect(mapped).toMatchObject({
      status: 'EXEMPT',
      planName: 'Família (Isento)',
      coveredByLabel: 'Via Família',
      exemptionTargetType: 'USER',
      exemptionTargetId: 'u-jordan',
      canCreateMatch: true,
    });
  });

  it('atleta herda acesso de Treinador Particular isento', () => {
    const coach = makeUser({ id: 'u-coach', name: 'Coach Pro' });
    const athlete = makeUser({
      id: 'u-ath', name: 'Aluno',
      athleteProfile: {
        id: 'p-ath', playerCts: [],
        coachAthleteLinks: [{ id: 'cal-1', coachUserId: 'u-coach', coach: { id: 'u-coach', name: 'Coach Pro' } }],
      },
    });
    const exMap = new Map<string, ActiveExemptionBadgeInfo>([
      ['USER:u-coach', { accessSummary: 'Prazo (30d)', discountSummary: null, exemptionExpired: false, grantedPlanTier: null }],
    ]);
    const usersById = new Map([[coach.id, coach], [athlete.id, athlete]]);

    const mapped = mapUserFinancialStatus(buildRawFinancialUserData(athlete, 0, exMap, usersById));

    expect(mapped).toMatchObject({
      status: 'EXEMPT',
      planName: 'Via Treinador (Isento)',
      coveredByLabel: 'Via Treinador',
    });
  });

  it('Desvinculo da sil (isActive=true com playerCt ENDED) não vaza CT RKT nem Isento (Clube)', () => {
    const desvinculo = makeUser({
      id: 'u-desv', name: 'Desvinculo da sil', billingExempt: true,
      athleteProfile: {
        id: 'p-desv', coachAthleteLinks: [],
        playerCts: [{
          status: 'ENDED',
          ct: { id: 'ct-rkt', name: 'CT RKT', status: 'ACTIVE', closureStatus: 'NONE', billingExempt: true, subscriptions: [] },
        }],
      },
    });

    const mapped = mapUserFinancialStatus(buildRawFinancialUserData(desvinculo, 0, new Map(), new Map([[desvinculo.id, desvinculo]])));

    expect(mapped.clubName).toBeNull();
    expect(mapped.planName).toBe('Isento');
  });
});
