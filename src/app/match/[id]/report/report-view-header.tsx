import type { ReportData } from './report.types';
import { formatDate } from './report-view.logic';
import { BrandLogo } from '@/components/ui/brand-logo';
import { ArrowLeftIcon } from '@/components/help/help-icons';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { getMatchFormatDisplayLabel } from '@/app/gestor/club-matches.logic';

interface ReportHeaderProps {
  report: ReportData;
  onContinue: () => void;
  onDashboard: () => void;
  onExport?: () => void;
  onStartTour?: () => void;
  showTourBadge?: boolean;
}

const COURT_TYPE_LABELS: Record<string, string> = {
  GRASS: 'Grama', CLAY: 'Saibro', HARD: 'Piso duro', CARPET: 'Carpete', INDOOR: 'Indoor',
};

const STATE_LABELS: Record<string, string> = {
  FINISHED: 'Finalizada', IN_PROGRESS: 'Em andamento',
};

function buildHeaderMetaLine(report: ReportData): string {
  const items = [report.tournamentName, report.round, report.category]
    .filter(Boolean)
    .filter((v, i, arr) => i === 0 || v !== arr[i - 1]);
  if (report.courtType) items.push(COURT_TYPE_LABELS[report.courtType.toUpperCase()] ?? report.courtType);
  const base = items.length > 0 ? items.join(' · ') : 'Sem metadados adicionais';
  const temp = report.temperature != null ? ` · ${report.temperature}°` : '';
  const hum = report.humidity != null ? ` · ${report.humidity}% umidade` : '';
  return `${base}${temp}${hum}`;
}

export function ReportHeader({ report, onContinue, onDashboard, onStartTour, showTourBadge }: ReportHeaderProps) {
  const colors = usePlayerColors();
  const isDoubles = report.matchType === 'DOUBLES';
  const p1Name = isDoubles && report.player1Partner ? `${report.player1.name} / ${report.player1Partner.name}` : report.player1.name;
  const p2Name = isDoubles && report.player2Partner ? `${report.player2.name} / ${report.player2Partner.name}` : report.player2.name;
  const stateLabel = STATE_LABELS[report.state] ?? 'Aguardando';

  return (
    <header className="sticky top-0 z-30 bg-telemetry-card/95 backdrop-blur-md border-b border-telemetry-border/15 px-4 sm:px-6 py-3 sm:py-4 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-5 min-w-0">
          <BrandLogo size="xl" href="/dashboard" priority />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-telemetry-text-primary">Relatório da Partida</h1>
            <p className="text-sm text-telemetry-text-muted mt-1 break-words">
              <span className={`font-semibold ${colors.p1}`}>{isDoubles ? 'Dupla 1' : 'P1'}</span>{' '}
              <span className={colors.p1}>{p1Name}</span> vs{' '}
              <span className={`font-semibold ${colors.p2}`}>{isDoubles ? 'Dupla 2' : 'P2'}</span>{' '}
              <span className={colors.p2}>{p2Name}</span> · {isDoubles ? 'Duplas · ' : ''}{getMatchFormatDisplayLabel(report.format)} · {stateLabel}
            </p>
            <p className="text-xs text-telemetry-text-muted/70 mt-1">
              Criada: {formatDate(report.createdAt ?? null)} · Início: {formatDate(report.startedAt)} · Fim: {formatDate(report.finishedAt)}
            </p>
            <p className="text-xs text-telemetry-text-muted/70 mt-1">{buildHeaderMetaLine(report)}</p>
            {report.finishNote ? <p className="text-xs text-telemetry-alert mt-1">Nota de encerramento: {report.finishNote}</p> : null}
          </div>
        </div>
        <div className="flex flex-wrap justify-start md:justify-end gap-2 sm:gap-3 shrink-0">
          {onStartTour && (
            <button type="button" onClick={onStartTour} className="relative px-4 py-2 bg-telemetry-blue/10 border border-telemetry-blue/40 hover:bg-telemetry-blue/20 text-telemetry-blue-light font-semibold rounded-xl text-sm transition-colors cursor-pointer">
              ? Tour do relatório
              {showTourBadge && <span className="absolute -top-2 -right-2 rounded-full bg-telemetry-volt px-2 py-1 text-xs font-bold text-telemetry-base">Novo</span>}
            </button>
          )}
          {report.state !== 'FINISHED' && <button onClick={onContinue} className="px-4 py-2 bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-xl text-sm transition-opacity shadow-sm cursor-pointer">Continuar Anotação</button>}
          <button onClick={onDashboard} className="inline-flex items-center gap-2 px-4 py-2 bg-transparent border border-telemetry-border/15 hover:bg-telemetry-elevated text-telemetry-text-primary font-semibold rounded-xl text-sm transition-colors cursor-pointer"><ArrowLeftIcon className="h-4 w-4 shrink-0" />Dashboard</button>
        </div>
      </div>
    </header>
  );
}
