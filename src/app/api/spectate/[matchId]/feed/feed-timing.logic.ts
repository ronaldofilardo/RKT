import { logger } from '@/lib/logger';

export interface FeedTimer {
  measure<T>(stage: 'auth' | 'agg' | 'view', fn: () => Promise<T>): Promise<T>;
  headerValue(): string;
  logIfSlow(matchId: string): void;
}

const SLOW_THRESHOLD_MS = 1_000;

/** Mede etapas da rota de feed e expõe `Server-Timing` para diagnosticar latência. */
export function createFeedTimer(): FeedTimer {
  const startedAt = performance.now();
  const marks: Array<{ stage: string; ms: number }> = [];

  return {
    async measure<T>(stage: 'auth' | 'agg' | 'view', fn: () => Promise<T>): Promise<T> {
      const t0 = performance.now();
      try {
        return await fn();
      } finally {
        marks.push({ stage, ms: Math.round((performance.now() - t0) * 10) / 10 });
      }
    },
    headerValue() {
      const total = Math.round((performance.now() - startedAt) * 10) / 10;
      const parts = marks.map((m) => `${m.stage};dur=${m.ms}`);
      parts.push(`total;dur=${total}`);
      return parts.join(', ');
    },
    logIfSlow(matchId: string) {
      const total = Math.round((performance.now() - startedAt) * 10) / 10;
      if (total < SLOW_THRESHOLD_MS) return;
      const detail = marks.map((m) => `${m.stage}=${m.ms}ms`).join(' ');
      logger.warn(`[spectate/feed] lento (${total}ms) env=${process.env.NODE_ENV} match=${matchId} ${detail}`);
    },
  };
}
