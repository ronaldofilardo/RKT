import { buildDelinquencyBillingState } from '../delinquency-state.logic';
import { calculateBillingState } from '../quota-engine.logic';

describe('delinquency-state.logic (carência D0-D5 e estágios)', () => {
  const now = new Date('2026-02-10T12:00:00Z');

  it('mantém acesso ACTIVE em carência durante D0-D4 mesmo para conta antiga', () => {
    const state = calculateBillingState({
      activeArea: 'GESTOR',
      subscriptionStatus: 'PAST_DUE',
      pastDueSince: new Date('2026-02-07T12:00:00Z'), // 3 dias atrás
      matchesCount: 50,
      accountCreatedAt: new Date('2025-01-01T00:00:00Z'),
      now,
    });
    expect(state.status).toBe('ACTIVE');
    expect(state.canCreateMatch).toBe(true);
    expect(state.canAddAthletes).toBe(true);
    expect(state.daysOverdue).toBe(3);
  });

  it('bloqueia acesso como PAST_DUE a partir de D+5', () => {
    const state = buildDelinquencyBillingState({
      subscriptionStatus: 'PAST_DUE',
      pastDueSince: new Date('2026-02-05T12:00:00Z'), // 5 dias
      target: 'GESTOR_CT',
      matchesUsed: 10,
      now,
    });
    expect(state?.status).toBe('PAST_DUE');
    expect(state?.canCreateMatch).toBe(false);
    expect(state?.lateFeeRate).toBe(0);
  });

  it('aplica lateFeeRate 0.1 entre D+30 e D+59 e INACTIVE em D+60+', () => {
    const d35 = buildDelinquencyBillingState({
      subscriptionStatus: 'PAST_DUE',
      pastDueSince: new Date('2026-01-06T12:00:00Z'),
      target: 'ATLETA_INDEPENDENTE',
      matchesUsed: 4,
      now,
    });
    expect(d35?.status).toBe('PAST_DUE');
    expect(d35?.lateFeeRate).toBe(0.1);

    const d65 = buildDelinquencyBillingState({
      subscriptionStatus: 'PAST_DUE',
      pastDueSince: new Date('2025-12-07T12:00:00Z'),
      target: 'ATLETA_INDEPENDENTE',
      matchesUsed: 4,
      now,
    });
    expect(d65?.status).toBe('INACTIVE');
    expect(d65?.canCreateMatch).toBe(false);
  });
});
