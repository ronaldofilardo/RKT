import Image from 'next/image';
import type { DashboardMatchPayload } from './MatchCard';

interface MatchActionsProps {
  match: DashboardMatchPayload;
  onReport?: (match: DashboardMatchPayload) => void;
  onFinish?: (match: DashboardMatchPayload) => void;
  onDelete?: (match: DashboardMatchPayload) => void;
  onShare?: (match: DashboardMatchPayload) => void;
  isCreator?: boolean;
}

export function MatchActions({ match, onReport, onFinish, onDelete, onShare, isCreator = true }: MatchActionsProps) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {onShare && (
        <button
          type="button"
          data-testid={`match-card-share-${match.id}`}
          onClick={(e) => {
            e.stopPropagation();
            if (isCreator) onShare(match);
          }}
          disabled={!isCreator}
          className={`inline-flex items-center justify-center transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue rounded ${
            !isCreator ? 'opacity-30 cursor-not-allowed hover:scale-100' : 'cursor-pointer'
          }`}
          title={!isCreator ? 'Apenas o criador ou anotador pode compartilhar transmissão' : 'Compartilhar transmissão'}
          aria-label="Compartilhar transmissão"
        >
          <Image
            src="/icons/compartilhar.webp"
            alt="Compartilhar transmissão"
            width={38}
            height={28}
            className="h-7 w-auto object-contain drop-shadow-sm"
          />
        </button>
      )}
      {onReport && (
        <button
          type="button"
          data-testid={`match-card-report-${match.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onReport(match);
          }}
          className="inline-flex items-center justify-center transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue rounded cursor-pointer"
          title="Stats"
          aria-label="Stats"
        >
          <Image
            src="/icons/relatorio.webp"
            alt="Stats"
            width={38}
            height={28}
            className="h-7 w-auto object-contain drop-shadow-sm"
          />
        </button>
      )}
      {match.state === 'IN_PROGRESS' && onFinish && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFinish(match);
          }}
          className="p-1 rounded text-telemetry-volt hover:bg-telemetry-volt/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
          title="Encerrar partida"
          aria-label="Encerrar partida"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </button>
      )}
      {(match.state === 'SCHEDULED' || match.state === 'IN_PROGRESS') && onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(match);
          }}
          className="p-1 rounded text-telemetry-error hover:bg-telemetry-error/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
          title="Excluir partida"
          aria-label="Excluir partida"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      )}
    </div>
  );
}
