import type { MatchLiveActivity } from './types-matches';

export interface LiveBadgePresentation {
  label: string;
  className: string;
  title: string;
  showLiveDot: boolean;
}

const BASE = 'inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer';
const PRIMARY_CLS = `${BASE} bg-telemetry-blue text-white hover:opacity-90`;
const ALERT_CLS = `${BASE} bg-telemetry-alert/15 text-telemetry-alert border border-telemetry-alert/35 hover:bg-telemetry-alert/25`;
const PAUSED_CLS = `${BASE} bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30 hover:bg-telemetry-blue/25`;
const MUTED_CLS = `${BASE} bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/30 hover:bg-telemetry-elevated/80`;
const STALE_CLS = `${BASE} bg-telemetry-elevated text-telemetry-alert border border-telemetry-alert/30 hover:bg-telemetry-alert/10`;

export function formatStaleLabel(activity: MatchLiveActivity): string {
  if (activity.staleDays != null) return `Parada há ${activity.staleDays}d`;
  return `Parada há ${activity.staleHours ?? 4}h`;
}

export function resolveLiveBadgePresentation(
  activity?: MatchLiveActivity | null,
  annotatorName?: string,
): LiveBadgePresentation {
  const who = annotatorName ? ` (${annotatorName})` : '';
  if (!activity) {
    return { label: 'Ao vivo', className: PRIMARY_CLS, title: `Acompanhar partida ao vivo${who}`, showLiveDot: false };
  }
  if (activity.status === 'LIVE_ACTIVE') {
    return { label: 'Ao vivo', className: PRIMARY_CLS, title: `Anotação ativa agora${who} — clique para acompanhar`, showLiveDot: true };
  }
  if (activity.status === 'NO_SIGNAL') {
    return { label: 'Sem sinal', className: ALERT_CLS, title: `Sessão aberta sem sinal há mais de 1 min${who} — clique para ver placar`, showLiveDot: false };
  }
  if (activity.status === 'STARTED_NO_POINTS') {
    const detail = activity.hasActiveSession ? 'Anotador conectado, aguardando 1º ponto' : 'Partida iniciada sem pontos registrados';
    return { label: 'Sem pontos', className: MUTED_CLS, title: `${detail}${who} — clique para visualizar`, showLiveDot: false };
  }
  if (activity.status === 'STALE') {
    const label = formatStaleLabel(activity);
    return { label, className: STALE_CLS, title: `Sem anotações (${label.toLowerCase()}, não finalizada)${who} — clique para ver placar`, showLiveDot: false };
  }
  return { label: 'Pausada', className: PAUSED_CLS, title: `Anotação pausada${who} — clique para ver placar`, showLiveDot: false };
}
