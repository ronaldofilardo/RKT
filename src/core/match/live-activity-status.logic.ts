export type LiveActivityStatus =
  | 'LIVE_ACTIVE'
  | 'NO_SIGNAL'
  | 'PAUSED'
  | 'STARTED_NO_POINTS'
  | 'STALE';

export interface MatchLiveActivity {
  status: LiveActivityStatus;
  lastActivityAt: string | null;
  staleHours: number | null;
  staleDays: number | null;
  hasActiveSession?: boolean;
}

export interface ClassifyLiveActivityParams {
  state: string;
  pointCount: number;
  hasActiveSession: boolean;
  lastHeartbeatAt?: Date | string | null;
  lastPointReceivedAt?: Date | string | null;
  lastSessionChangeAt?: Date | string | null;
  startedAt?: Date | string | null;
  createdAt?: Date | string | null;
  nowMs: number;
}

export const LIVE_ACTIVE_WINDOW_MS = 60_000;
export const STALE_HOURS_THRESHOLD_MS = 4 * 60 * 60 * 1000;
export const STALE_DAYS_THRESHOLD_MS = 12 * 60 * 60 * 1000;

function toMs(value?: Date | string | null): number {
  if (!value) return 0;
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function isLiveSignalActive(
  hasActiveSession: boolean,
  hbMs: number,
  ptMs: number,
  changeMs: number,
  nowMs: number,
): boolean {
  if (hasActiveSession) {
    const activeSignalMs = Math.max(hbMs, ptMs, changeMs);
    return activeSignalMs > 0 && nowMs - activeSignalMs <= LIVE_ACTIVE_WINDOW_MS;
  }
  return ptMs > 0 && ptMs > changeMs && nowMs - ptMs <= LIVE_ACTIVE_WINDOW_MS;
}

export function classifyLiveActivity(params: ClassifyLiveActivityParams): MatchLiveActivity | null {
  if (params.state !== 'IN_PROGRESS') return null;
  const { nowMs, pointCount, hasActiveSession } = params;
  const hbMs = toMs(params.lastHeartbeatAt);
  const ptMs = toMs(params.lastPointReceivedAt);
  const changeMs = toMs(params.lastSessionChangeAt);
  const lastMs = Math.max(ptMs, hbMs, changeMs, toMs(params.startedAt), toMs(params.createdAt));
  const lastActivityAt = lastMs > 0 ? new Date(lastMs).toISOString() : null;
  const ageMs = lastMs > 0 ? Math.max(0, nowMs - lastMs) : 0;

  if (ageMs > STALE_DAYS_THRESHOLD_MS) {
    return { status: 'STALE', lastActivityAt, staleHours: null, staleDays: Math.max(1, Math.floor(ageMs / 86_400_000)), hasActiveSession };
  }
  if (ageMs > STALE_HOURS_THRESHOLD_MS) {
    return { status: 'STALE', lastActivityAt, staleHours: Math.max(4, Math.floor(ageMs / 3_600_000)), staleDays: null, hasActiveSession };
  }
  if (pointCount <= 0) {
    return { status: 'STARTED_NO_POINTS', lastActivityAt, staleHours: null, staleDays: null, hasActiveSession };
  }
  if (isLiveSignalActive(hasActiveSession, hbMs, ptMs, changeMs, nowMs)) {
    return { status: 'LIVE_ACTIVE', lastActivityAt, staleHours: null, staleDays: null, hasActiveSession };
  }
  return { status: hasActiveSession ? 'NO_SIGNAL' : 'PAUSED', lastActivityAt, staleHours: null, staleDays: null, hasActiveSession };
}
