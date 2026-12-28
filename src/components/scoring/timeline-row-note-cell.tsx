'use client';

import type { TimelinePoint } from '@/core/scoring/types';
import { AudioNotePlayer } from './AudioNotePlayer';
import { formatPiqueBadge } from './timeline-format-pique.logic';

const TD = 'px-1.5 py-1.5 text-[10px]';

const NOTE_PLACEHOLDER = /^SET\s+\d+$/i;

function normalizeNote(note: string): string {
  return note
    .replace(/Match Tie-?break/ig, 'MTB')
    .replace(/Tie-?break/ig, 'TB')
    .replace(/Match Tie-?brake/ig, 'MTB')
    .replace(/Tie-?brake/ig, 'TB');
}

/** Última célula: observação de texto, chip discreto de quique e player de áudio. */
export function NoteCell({ p, matchId }: { p: TimelinePoint; matchId: string }) {
  const hasText = Boolean(p.note) && !NOTE_PLACEHOLDER.test(p.note ?? '');
  const pique = formatPiqueBadge(p);
  const badgeTone = pique?.label === 'Própria'
    ? 'border-telemetry-alert/40 bg-telemetry-alert/15 text-telemetry-alert'
    : 'border-telemetry-volt/35 bg-telemetry-volt/10 text-telemetry-volt';

  return (
    <td className={`${TD} text-telemetry-text-muted whitespace-normal break-words`}>
      <div className="flex flex-col gap-1 items-start">
        {pique && (
          <span
            title={pique.title}
            className={`inline-flex items-center gap-1 rounded border px-1 py-0.5 text-[9px] font-semibold leading-none ${badgeTone}`}
          >
            <svg className="w-2.5 h-2.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10zm0-7a3 3 0 100-6 3 3 0 000 6z" />
            </svg>
            <span>{pique.label}</span>
          </span>
        )}
        {hasText && <span>📝 {normalizeNote(p.note ?? '')}</span>}
        {p.hasAudioNote && p.pointId && (
          <AudioNotePlayer matchId={matchId} pointId={p.pointId} durationMs={p.audioNoteDuration} />
        )}
        {!hasText && !p.hasAudioNote && !pique ? '–' : null}
      </div>
    </td>
  );
}
