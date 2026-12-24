'use client';

import type { SpectatorView } from '@/core/spectate/types';
import type { SpectatorFeedState } from '@/hooks/useSpectatorFeed';
import { SpectatorHeader } from './SpectatorHeader';
import { SpectatorCorrectionBanner } from './SpectatorCorrectionBanner';
import { SpectatorScoreboard } from './SpectatorScoreboard';
import { SpectatorTabs } from './SpectatorTabs';
import { SpectatorScoreAnnouncer } from './SpectatorScoreAnnouncer';
import { SpectatorEmptyState } from '@/components/spectate/SpectatorEmptyState';
import { SpectatorStatusBanner } from '@/components/spectate/SpectatorStatusBanner';
import { useSpectatorWakeLockPreference } from './use-spectator-wake-lock-preference';
import { useSpectatorLegendPreference } from './use-spectator-legend-preference';
import { SpectatorWakeLockToggle } from './SpectatorWakeLockToggle';
import { SpectatorLegendToggle } from './SpectatorLegendToggle';

interface Props {
  view: SpectatorView;
  feed: SpectatorFeedState;
  updateText: string;
  /** No popup flutuante o botão voltar fica oculto. */
  hideBack?: boolean;
}

/** Conteúdo da tela de acompanhamento (compartilhado entre a página do convite e o popup do gestor). */
export function SpectatorLiveContent({ view, feed, updateText, hideBack = false }: Props) {
  const {
    status, ageSeconds, correctionAlert, clearCorrectionAlert,
    isClientOffline, isSessionExpired, resumeSession, lastUpdated,
  } = feed;

  const { isWakeLockWanted, toggleWakeLock } = useSpectatorWakeLockPreference(status);
  const { showLegendTooltips, toggleLegendTooltips } = useSpectatorLegendPreference();

  const [side1] = view.match.sides;
  const side2 = view.match.sides[1];
  const showBanner = isClientOffline || status === 'NO_SIGNAL';
  const bannerKind = isClientOffline ? 'OFFLINE' : 'NO_SIGNAL';

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-telemetry-card">
      <SpectatorScoreAnnouncer score={view.score} side1Label={side1.label} side2Label={side2.label} />
      {!hideBack && (
        <SpectatorHeader match={view.match} status={status} updateText={updateText} onRefresh={feed.refresh} isRefreshing={feed.isRefreshing} />
      )}
      <div className="shrink-0 bg-telemetry-card flex flex-col gap-2 px-3 pt-2 empty:hidden">
        <SpectatorCorrectionBanner alert={correctionAlert} onDismiss={clearCorrectionAlert} />
        {showBanner && <SpectatorStatusBanner kind={bannerKind} ageSeconds={ageSeconds} lastUpdated={lastUpdated} />}
      </div>
      {status !== 'NOT_STARTED' && <SpectatorScoreboard view={view} isDimmed={isClientOffline || status === 'NO_SIGNAL'} showServerIcon={!hideBack} />}
      {status === 'FINISHED' && (
        <p className="shrink-0 bg-telemetry-card px-3 py-1 text-xs text-telemetry-text-muted m-0 text-center">
          Encerrada. Você acompanha até 7 dias após o término.
        </p>
      )}
      {status === 'NOT_STARTED' ? (
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide p-3">
          <SpectatorEmptyState icon="hourglass" title="A partida ainda não começou" description="Os pontos aparecem aqui assim que o anotador registrar o primeiro." />
        </div>
      ) : (
        <SpectatorTabs view={view} showLegendTooltips={showLegendTooltips} isGuestView={!hideBack} />
      )}
      {isSessionExpired && (
        <div className="shrink-0 mx-3 mb-2 p-2.5 rounded-lg bg-telemetry-base/80 border border-telemetry-border/20 text-center space-y-1.5">
          <p className="text-xs text-telemetry-text-muted m-0">Transmissão em pausa para economizar dados.</p>
          <button type="button" onClick={resumeSession} className="px-3 py-1 bg-white text-black text-xs font-medium rounded-md hover:bg-white/90 transition-colors">
            Continuar acompanhando
          </button>
        </div>
      )}
      {status !== 'NOT_STARTED' && (
        <footer className="shrink-0 border-t border-telemetry-border/15 bg-telemetry-card px-3 py-2 space-y-2">
          <SpectatorLegendToggle isActive={showLegendTooltips} onToggle={toggleLegendTooltips} />
          {status !== 'FINISHED' && <SpectatorWakeLockToggle isActive={isWakeLockWanted} onToggle={toggleWakeLock} />}
        </footer>
      )}
    </div>
  );
}
