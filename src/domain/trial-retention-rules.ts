export const TRIAL_READ_ONLY_DAYS = 30;
export const TRIAL_COLD_GRACE_DAYS = 60;
export const TRIAL_NOTICE_DAYS = [0, 15, 23, 29] as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type TrialRetentionStage =
  | 'NONE'
  | 'READ_ONLY_D0_D30'
  | 'GRACE_COLD_D30_D60'
  | 'ELIGIBLE_ANONYMIZATION';

export type TrialNoticeMilestone = 'D+0' | 'D+15' | 'D+23' | 'D+29' | null;

export interface TrialRetentionEvaluation {
  stage: TrialRetentionStage;
  daysSinceTrialEnd: number;
  daysUntilColdGrace: number | null;
  noticeMilestone: TrialNoticeMilestone;
  readOnlyEndsAt: string | null;
  retentionEndsAt: string | null;
}

function resolveMilestone(days: number): TrialNoticeMilestone {
  if (days >= 29 && days < TRIAL_READ_ONLY_DAYS) return 'D+29';
  if (days >= 23 && days < 29) return 'D+23';
  if (days >= 15 && days < 23) return 'D+15';
  if (days >= 0 && days < 15) return 'D+0';
  return null;
}

/** Avalia o estágio pós-degustação (D+0..D+30 modo consulta → D+30..D+60 carência fria → anonimização). */
export function evaluateTrialRetention(
  trialExpiredAt: Date | string | null | undefined,
  now: Date = new Date(),
): TrialRetentionEvaluation {
  if (!trialExpiredAt) {
    return {
      stage: 'NONE', daysSinceTrialEnd: 0, daysUntilColdGrace: null,
      noticeMilestone: null, readOnlyEndsAt: null, retentionEndsAt: null,
    };
  }
  const start = typeof trialExpiredAt === 'string' ? new Date(trialExpiredAt) : trialExpiredAt;
  if (Number.isNaN(start.getTime())) {
    return {
      stage: 'NONE', daysSinceTrialEnd: 0, daysUntilColdGrace: null,
      noticeMilestone: null, readOnlyEndsAt: null, retentionEndsAt: null,
    };
  }
  const days = Math.max(0, Math.floor((now.getTime() - start.getTime()) / MS_PER_DAY));
  const readOnlyEndsAt = new Date(start.getTime() + TRIAL_READ_ONLY_DAYS * MS_PER_DAY).toISOString();
  const retentionEndsAt = new Date(start.getTime() + TRIAL_COLD_GRACE_DAYS * MS_PER_DAY).toISOString();
  if (days < TRIAL_READ_ONLY_DAYS) {
    return {
      stage: 'READ_ONLY_D0_D30', daysSinceTrialEnd: days,
      daysUntilColdGrace: TRIAL_READ_ONLY_DAYS - days,
      noticeMilestone: resolveMilestone(days), readOnlyEndsAt, retentionEndsAt,
    };
  }
  const stage: TrialRetentionStage = days < TRIAL_COLD_GRACE_DAYS ? 'GRACE_COLD_D30_D60' : 'ELIGIBLE_ANONYMIZATION';
  return { stage, daysSinceTrialEnd: days, daysUntilColdGrace: 0, noticeMilestone: null, readOnlyEndsAt, retentionEndsAt };
}
