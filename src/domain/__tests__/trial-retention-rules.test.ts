import { evaluateTrialRetention } from '../trial-retention-rules';

describe('evaluateTrialRetention', () => {
  const start = new Date('2026-12-01T00:00:00Z');
  const day = (n: number) => new Date(start.getTime() + n * 24 * 60 * 60 * 1000);

  it('retorna NONE quando trialExpiredAt é nulo', () => {
    expect(evaluateTrialRetention(null, start).stage).toBe('NONE');
  });

  it.each([
    [0, 'READ_ONLY_D0_D30', 'D+0', 30],
    [15, 'READ_ONLY_D0_D30', 'D+15', 15],
    [23, 'READ_ONLY_D0_D30', 'D+23', 7],
    [29, 'READ_ONLY_D0_D30', 'D+29', 1],
    [30, 'GRACE_COLD_D30_D60', null, 0],
    [59, 'GRACE_COLD_D30_D60', null, 0],
    [60, 'ELIGIBLE_ANONYMIZATION', null, 0],
  ] as const)('no dia %i retorna estágio %s e marco %s', (d, stage, milestone, remaining) => {
    const res = evaluateTrialRetention(start, day(d));
    expect(res.stage).toBe(stage);
    expect(res.noticeMilestone).toBe(milestone);
    expect(res.daysUntilColdGrace).toBe(remaining);
  });
});
