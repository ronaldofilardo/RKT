import { deriveFinancialUserProfiles } from '../users-financial-profiles';
import type { CtSummary, FinancialUserQueryRow } from '../users-financial-types';

function makeCt(overrides: Partial<CtSummary> = {}): CtSummary {
  return {
    id: 'ct-1', name: 'CT Central', status: 'ACTIVE', closureStatus: 'NONE',
    billingExempt: false, subscriptions: [], ...overrides,
  };
}

function makeQueryUser(overrides: Partial<FinancialUserQueryRow> = {}): FinancialUserQueryRow {
  return {
    id: 'u1', name: 'Usuário', email: 'u@test.com', cpf: null, role: 'ANNOTATOR',
    isActive: true, billingExempt: false, createdAt: new Date('2026-01-01'),
    memberships: [], coachAthleteLinks: [], athleteProfile: null,
    guardianLinks: [], spectatingMatches: [], subscriptions: [], ...overrides,
  };
}

describe('deriveFinancialUserProfiles', () => {
  it('identifica Admin, Suporte e Gestor mesmo quando role é ANNOTATOR', () => {
    expect(deriveFinancialUserProfiles(makeQueryUser({ role: 'ADMIN' }))).toEqual(['Admin']);
    expect(deriveFinancialUserProfiles(makeQueryUser({
      memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE', ctId: null, ct: null }],
    }))).toEqual(['Suporte']);
    expect(deriveFinancialUserProfiles(makeQueryUser({
      memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId: 'ct-1', ct: makeCt() }],
    }))).toEqual(['Gestor']);
  });

  it('diferencia Treinador de Clube, Particular e Ambos', () => {
    const clube = deriveFinancialUserProfiles(makeQueryUser({
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1', ct: makeCt() }],
    }));
    const particular = deriveFinancialUserProfiles(makeQueryUser({
      coachAthleteLinks: [{ id: 'l1', status: 'ACTIVE' }],
    }));
    const ambos = deriveFinancialUserProfiles(makeQueryUser({
      memberships: [
        { kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1', ct: makeCt() },
        { kind: 'TREINADOR', status: 'ACTIVE', ctId: null, ct: null },
      ],
    }));
    expect(clube).toEqual(['Treinador de Clube']);
    expect(particular).toEqual(['Treinador Particular']);
    expect(ambos).toEqual(['Treinador (Clube e Particular)']);
  });

  it('diferencia Atleta Particular, de Clube e Ambos (coachLink ou ATLETA_PRO)', () => {
    const particular = deriveFinancialUserProfiles(makeQueryUser({
      athleteProfile: { id: 'p1', coachAthleteLinks: [], playerCts: [] },
    }));
    const clube = deriveFinancialUserProfiles(makeQueryUser({
      athleteProfile: { id: 'p2', coachAthleteLinks: [], playerCts: [{ status: 'ACTIVE', ct: makeCt() }] },
    }));
    const ambosViaCoach = deriveFinancialUserProfiles(makeQueryUser({
      athleteProfile: { id: 'p3', coachAthleteLinks: [{ id: 'ca1' }], playerCts: [{ status: 'ACTIVE', ct: makeCt() }] },
    }));
    const ambosViaPro = deriveFinancialUserProfiles(makeQueryUser({
      athleteProfile: { id: 'p4', coachAthleteLinks: [], playerCts: [{ status: 'ACTIVE', ct: makeCt() }] },
      subscriptions: [{ planTier: 'ATLETA_PRO', cycle: 'MONTHLY', status: 'ACTIVE' }],
    }));
    expect(particular).toEqual(['Atleta Particular']);
    expect(clube).toEqual(['Atleta de Clube']);
    expect(ambosViaCoach).toEqual(['Atleta (Clube e Particular)']);
    expect(ambosViaPro).toEqual(['Atleta (Clube e Particular)']);
  });

  it('identifica Responsável, Espectador, multi-perfil e fallback Anotador', () => {
    const multi = deriveFinancialUserProfiles(makeQueryUser({
      memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId: 'ct-1', ct: makeCt() }],
      athleteProfile: { id: 'p5', coachAthleteLinks: [], playerCts: [{ status: 'ACTIVE', ct: makeCt() }] },
      guardianLinks: [{ id: 'g1' }],
    }));
    const espectador = deriveFinancialUserProfiles(makeQueryUser({ spectatingMatches: [{ id: 's1' }] }));
    const anotador = deriveFinancialUserProfiles(makeQueryUser());

    expect(multi).toEqual(['Gestor', 'Atleta de Clube', 'Responsável']);
    expect(espectador).toEqual(['Espectador']);
    expect(anotador).toEqual(['Anotador']);
  });

  it('preserva último perfil em conta encerrada via vínculos ENDED', () => {
    const encerrado = deriveFinancialUserProfiles(makeQueryUser({
      isActive: false,
      memberships: [{ kind: 'GESTOR', status: 'ENDED', ctId: 'ct-1', ct: makeCt({ status: 'SUSPENDED', closureStatus: 'APPROVED' }) }],
    }));
    expect(encerrado).toEqual(['Gestor']);
  });

  it('reconhece titular FAMILY_ADULT-only como Responsável', () => {
    const holder = deriveFinancialUserProfiles(makeQueryUser({ createdPlayers: [{ id: 'p-adult' }] }));
    expect(holder).toEqual(['Responsável']);
  });
});
