export const CLOSURE_AGING_AMBER_DAYS = 7;
export const CLOSURE_AGING_RED_DAYS = 15;
export const CLOSURE_EXPORT_WINDOW_DAYS = 30;

export interface ClosureTimelineInput {
  closureStatus: string | null | undefined;
  closureRequestedAt: Date | string | null | undefined;
  closureDecidedAt: Date | string | null | undefined;
  now?: Date;
}

export interface ClosureTimeline {
  stage: 'NONE' | 'PENDING' | 'EXPORT_WINDOW' | 'RETENTION' | 'DUE_FOR_DELETION';
  daysWaiting: number;
  aging: 'normal' | 'warn' | 'critical';
  daysLeftToExport: number | null;
}

function elapsedDays(start: Date | string, now: Date): number {
  const value = typeof start === 'string' ? new Date(start) : start;
  if (Number.isNaN(value.getTime())) return 0;
  return Math.max(0, Math.floor((now.getTime() - value.getTime()) / 86400000));
}

export function evaluateClosureTimeline(input: ClosureTimelineInput): ClosureTimeline {
  const now = input.now ?? new Date();
  const status = input.closureStatus ?? 'NONE';
  if (status === 'PENDING' && input.closureRequestedAt) {
    const daysWaiting = elapsedDays(input.closureRequestedAt, now);
    return {
      stage: 'PENDING',
      daysWaiting,
      aging: daysWaiting >= CLOSURE_AGING_RED_DAYS ? 'critical' : daysWaiting >= CLOSURE_AGING_AMBER_DAYS ? 'warn' : 'normal',
      daysLeftToExport: null,
    };
  }
  if (status === 'APPROVED' && input.closureDecidedAt) {
    const elapsed = elapsedDays(input.closureDecidedAt, now);
    const daysLeftToExport = Math.max(0, CLOSURE_EXPORT_WINDOW_DAYS - elapsed);
    return {
      stage: elapsed <= CLOSURE_EXPORT_WINDOW_DAYS ? 'EXPORT_WINDOW' : 'RETENTION',
      daysWaiting: 0,
      aging: 'normal',
      daysLeftToExport,
    };
  }
  return { stage: 'NONE', daysWaiting: 0, aging: 'normal', daysLeftToExport: null };
}
