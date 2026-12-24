import { getMatchFormatDisplayLabel } from '@/app/gestor/club-matches.logic';

export interface MatchInfoData {
  tournamentName?: string | null; clubName?: string | null; round?: string | null; category?: string | null;
  courtType?: string | null; format?: string | null; temperature?: number | null; humidity?: number | null;
  startedAt?: string | null; finishedAt?: string | null; state?: string | null; details?: string | null; finishNote?: string | null;
}

type InfoItem = { label?: string; value: string; isHighlight?: boolean };

const COURT_TYPE_LABELS: Record<string, string> = {
  GRASS: 'Grama', CLAY: 'Saibro', HARD: 'Piso duro', CARPET: 'Carpete', INDOOR: 'Indoor',
};
const STATE_LABELS: Record<string, string> = {
  FINISHED: 'Finalizada', IN_PROGRESS: 'Em andamento', SCHEDULED: 'Agendada', CANCELLED: 'Cancelada',
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const INFO_ITEM_BUILDERS: Array<(info: MatchInfoData) => InfoItem | null> = [
  (i) => (i.tournamentName ? { label: 'Torneio', value: i.tournamentName } : null),
  (i) => (i.clubName ? { label: 'Clube', value: i.clubName } : null),
  (i) => (i.round ? { label: 'Rodada', value: i.round } : null),
  (i) => (i.category ? { label: 'Categoria', value: i.category } : null),
  (i) => (i.courtType ? { label: 'Quadra', value: COURT_TYPE_LABELS[i.courtType.toUpperCase()] ?? i.courtType } : null),
  (i) => (i.format ? { label: 'Formato', value: getMatchFormatDisplayLabel(i.format) } : null),
  (i) => (i.temperature != null ? { label: 'Temp', value: `${i.temperature}°C` } : null),
  (i) => (i.humidity != null ? { label: 'Umidade', value: `${i.humidity}%` } : null),
  (i) => (i.startedAt ? { label: 'Início', value: formatDateTime(i.startedAt) } : null),
  (i) => (i.finishedAt ? { label: 'Fim', value: formatDateTime(i.finishedAt) } : null),
  (i) => (i.state ? { label: 'Status', value: STATE_LABELS[i.state] ?? i.state } : null),
  (i) => (i.details ? { label: 'Detalhes', value: i.details, isHighlight: true } : null),
  (i) => (i.finishNote ? { label: 'Nota', value: i.finishNote } : null),
];

export function buildInfoItems(info: MatchInfoData): InfoItem[] {
  return INFO_ITEM_BUILDERS.map((fn) => fn(info)).filter((item): item is InfoItem => item !== null);
}

export function MatchInfoLine({ info }: { info: MatchInfoData }) {
  const items = buildInfoItems(info);
  if (items.length === 0) return null;
  return (
    <div data-testid="timeline-match-info" className="mt-3 bg-telemetry-elevated/80 border border-white/10 rounded-lg px-3 py-2 text-[11px]">
      <div className="font-semibold text-telemetry-text-primary text-[11px] mb-2 flex items-center gap-1.5">
        <span>ℹ️ Informações da Partida</span>
      </div>
      <div className="flex items-start gap-5 overflow-x-auto whitespace-nowrap scrollbar-thin pb-1">
        {items.map((item, idx) => (
          <div key={idx} className="flex flex-col shrink-0 min-w-max">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-telemetry-text-muted">{item.label}</span>
            <span className={item.isHighlight ? 'text-[11px] font-bold text-telemetry-volt mt-0.5' : 'text-[11px] font-medium text-telemetry-text-primary mt-0.5'}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
