import type { TimelinePoint } from '@/core/scoring/types';
import { resolveDetailChipClass, type PressureBadge } from './fio-do-jogo-ribbon-chips.logic';
import { buildRibbonInspectModel } from './fio-do-jogo-ribbon-inspect.logic';

interface Props {
  inspectedPoint: TimelinePoint | null;
  ribbonPoints: TimelinePoint[];
  onInspect: (point: TimelinePoint) => void;
  player1Name: string;
  player2Name: string;
  playerNameById?: Record<string, string>;
}

const BADGE_TONES: Record<PressureBadge['tone'], string> = {
  volt: 'bg-telemetry-volt text-white dark:text-black',
  alert: 'bg-telemetry-alert/20 text-telemetry-alert-light border border-telemetry-alert/40',
  neutral: 'bg-telemetry-card text-telemetry-text-primary border border-telemetry-border/30 dark:bg-telemetry-elevated/60 dark:border-telemetry-border/15',
};

const NAV_BTN_CLASS =
  'w-6 h-6 rounded border border-telemetry-border/30 dark:border-telemetry-border/15 flex items-center justify-center text-xs font-bold text-telemetry-text-primary hover:bg-telemetry-card disabled:opacity-30 disabled:pointer-events-none';

/** Two-row telemetry summary card with pressure, momentum, and shot chips. */
export function FioDoJogoRibbonInspect({
  inspectedPoint,
  ribbonPoints,
  onInspect,
  player1Name,
  player2Name,
  playerNameById,
}: Props) {
  if (!inspectedPoint) {
    return (
      <div className="mt-2 text-xs text-telemetry-text-muted italic">
        Dica: clique em qualquer ponto para abrir a telemetria do lance.
      </div>
    );
  }

  const selectedIndex = ribbonPoints.findIndex((pt) => pt.pointNumber === inspectedPoint.pointNumber);
  const prevPoint = selectedIndex > 0 ? ribbonPoints[selectedIndex - 1] : null;
  const nextPoint = selectedIndex >= 0 && selectedIndex < ribbonPoints.length - 1 ? ribbonPoints[selectedIndex + 1] : null;
  const vm = buildRibbonInspectModel({
    point: inspectedPoint,
    ribbonPoints,
    selectedIndex,
    player1Name,
    player2Name,
    playerNameById,
  });

  return (
    <div className="mt-2.5 p-2.5 rounded-lg bg-telemetry-elevated/80 dark:bg-black/40 border border-telemetry-border/20 dark:border-telemetry-border/10 space-y-1.5 text-xs animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-telemetry-volt">Ponto #{vm.pointNumber}</span>
          <span className="text-telemetry-text-muted/50 dark:text-white/30">•</span>
          <span className="font-semibold text-telemetry-text-primary font-sans tabular-nums">
            {vm.setLabel} · {vm.gamesScoreText} · {vm.gameScoreText}
          </span>
          {vm.pressureBadges.map((badge) => (
            <span key={badge.label} data-testid="ribbon-pressure-badge" className={`px-1.5 py-0.5 rounded text-xs font-bold uppercase ${BADGE_TONES[badge.tone]}`}>
              {badge.label}
            </span>
          ))}
          {vm.momentumLabel && (
            <span data-testid="ribbon-momentum-badge" className="px-1.5 py-0.5 rounded text-xs font-semibold bg-telemetry-card dark:bg-telemetry-elevated/60 text-telemetry-text-primary border border-telemetry-border/25">
              {vm.momentumLabel}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Ponto anterior" disabled={!prevPoint} onClick={() => prevPoint && onInspect(prevPoint)} className={NAV_BTN_CLASS}>
            ‹
          </button>
          <button type="button" aria-label="Próximo ponto" disabled={!nextPoint} onClick={() => nextPoint && onInspect(nextPoint)} className={NAV_BTN_CLASS}>
            ›
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-telemetry-text-muted">
        <span className="font-medium text-telemetry-text-primary">Sacador: {vm.serverName} ({vm.serveOrderLabel})</span>
        {vm.hitterName && <span className="px-1.5 py-0.5 rounded bg-telemetry-card/80 dark:bg-telemetry-elevated/40">Definição: {vm.hitterName}</span>}
        {vm.detailChips.map((chip) => (
          <span key={chip} data-testid="ribbon-detail-chip" className={`px-1.5 py-0.5 rounded ${resolveDetailChipClass(chip)}`}>
            {chip}
          </span>
        ))}
        {vm.audioBadge && <span className="px-1.5 py-0.5 rounded bg-telemetry-blue/15 text-telemetry-blue-light font-medium">{vm.audioBadge}</span>}
        {vm.notePreview && <span className="italic truncate max-w-xs" title={vm.notePreview}>“{vm.notePreview}”</span>}
      </div>
    </div>
  );
}
