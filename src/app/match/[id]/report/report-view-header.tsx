import type { ReportData } from './report.types';
import { formatDate } from './report-view.logic';
import { BrandLogo } from '@/components/ui/brand-logo';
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

export function ReportHeader({ report, onContinue, onDashboard, onExport: _onExport, onStartTour, showTourBadge }: ReportHeaderProps) {
  const colors = usePlayerColors();
  const stateLabel = report.state === 'FINISHED' ? 'Finalizada' : report.state === 'IN_PROGRESS' ? 'Em andamento' : 'Aguardando';
  const isDoubles = report.matchType === 'DOUBLES';
  const p1Name = isDoubles && report.player1Partner ? `${report.player1.name} / ${report.player1Partner.name}` : report.player1.name;
  const p2Name = isDoubles && report.player2Partner ? `${report.player2.name} / ${report.player2Partner.name}` : report.player2.name;

  const courtTypeMap: Record<string, string> = {
    GRASS: 'Grama',
    CLAY: 'Saibro',
    HARD: 'Piso duro',
    CARPET: 'Carpete',
    INDOOR: 'Indoor',
  };

  const metaItems = [report.tournamentName, report.round, report.category]
    .filter(Boolean)
    .filter((v, i, arr) => i === 0 || v !== arr[i - 1]);

  const courtLabel = report.courtType ? courtTypeMap[report.courtType.toUpperCase()] ?? report.courtType : null;
  if (courtLabel) metaItems.push(courtLabel);

  return (
    <header className="sticky top-0 z-30 bg-telemetry-card/95 backdrop-blur-md border-b border-white/10 px-6 py-4 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <BrandLogo size="xl" href="/dashboard" priority />
          <div>
            <h1 className="text-xl font-bold text-telemetry-text-primary">Relatório da Partida</h1>
            <p className="text-sm text-telemetry-text-muted mt-1">
              <span className={`font-semibold ${colors.p1}`}>{isDoubles ? 'Dupla 1' : 'P1'}</span>{' '}
              <span className={colors.p1}>{p1Name}</span> vs{' '}
              <span className={`font-semibold ${colors.p2}`}>{isDoubles ? 'Dupla 2' : 'P2'}</span>{' '}
              <span className={colors.p2}>{p2Name}</span> · {isDoubles ? 'Duplas · ' : ''}{getMatchFormatDisplayLabel(report.format)} · {stateLabel}
            </p>
            <p className="text-xs text-telemetry-text-muted/70 mt-1">
              Criada: {formatDate(report.createdAt ?? null)} · Início: {formatDate(report.startedAt)} · Fim: {formatDate(report.finishedAt)}
            </p>
            <p className="text-xs text-telemetry-text-muted/70 mt-1">
              {metaItems.length > 0 ? metaItems.join(' · ') : 'Sem metadados adicionais'}
              {report.temperature != null ? ` · ${report.temperature}°` : ''}
              {report.humidity != null ? ` · ${report.humidity}% umidade` : ''}
            </p>
            {report.finishNote ? <p className="text-xs text-telemetry-alert mt-1">Nota de encerramento: {report.finishNote}</p> : null}
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className="relative px-3.5 py-2 bg-telemetry-blue/10 border border-telemetry-blue/40 hover:bg-telemetry-blue/20 text-telemetry-blue-light font-semibold rounded-xl text-sm transition-colors cursor-pointer"
            >
              ? Tour do relatório
              {showTourBadge && (
                <span className="absolute -top-2 -right-2 rounded-full bg-telemetry-volt px-1.5 py-0.5 text-[10px] font-bold text-black">
                  Novo
                </span>
              )}
            </button>
          )}
          {report.state !== 'FINISHED' && <button onClick={onContinue} className="px-4 py-2 bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-xl text-sm transition-opacity shadow-sm cursor-pointer">Continuar Anotação</button>}
          <button onClick={onDashboard} className="px-4 py-2 bg-transparent border border-white/10 hover:bg-white/5 text-telemetry-text-primary font-semibold rounded-xl text-sm transition-colors cursor-pointer">← Dashboard</button>
        </div>
      </div>
    </header>
  );
}