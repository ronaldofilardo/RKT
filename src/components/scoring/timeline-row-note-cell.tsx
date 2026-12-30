'use client';

import type { TimelinePoint } from '@/core/scoring/types';
import { AudioNotePlayer } from './AudioNotePlayer';
import { formatFirstFaultPiqueBadge, formatPiqueBadge, type PiqueBadgeInfo } from './timeline-format-pique.logic';

const TD = 'px-1.5 py-1.5 text-[10px]';

const NOTE_PLACEHOLDER = /^SET\s+\d+$/i;

function normalizeNote(note: string): string {
  return note
    .replace(/Match Tie-?break/ig, 'MTB')
    .replace(/Tie-?break/ig, 'TB')
    .replace(/Match Tie-?brake/ig, 'MTB')
    .replace(/Tie-?brake/ig, 'TB');
}

function PiqueChip({ badge }: { badge: PiqueBadgeInfo }) {
  const isOwn = badge.label === 'Própria' || badge.label === '1º: Própria';
  const badgeTone = isOwn
    ? 'border-telemetry-alert/40 bg-telemetry-alert/15 text-telemetry-alert'
    : 'border-telemetry-volt/35 bg-telemetry-volt/10 text-telemetry-volt';
  return (
    <span
      title={badge.title}
      className={`inline-flex items-center gap-1 rounded border px-1 py-0.5 text-[9px] font-semibold leading-none ${badgeTone}`}
    >
      <svg className="w-2.5 h-2.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10zm0-7a3 3 0 100-6 3 3 0 000 6z" />
      </svg>
      <span>{badge.label}</span>
    </span>
  );
}

/** Última célula: observação de texto, chips discretos de quique e player de áudio. */
export function NoteCell({ p, matchId }: { p: TimelinePoint; matchId: string }) {
  const hasText = Boolean(p.note) && !NOTE_PLACEHOLDER.test(p.note ?? '');
  const firstFaultPique = formatFirstFaultPiqueBadge(p);
  const pique = formatPiqueBadge(p);

  return (
    <td className={`${TD} text-telemetry-text-muted whitespace-normal break-words`}>
      <div className="flex flex-col gap-1 items-start">
        {firstFaultPique && <PiqueChip badge={firstFaultPique} />}
        {pique && <PiqueChip badge={pique} />}
        {hasText && <span>📝 {normalizeNote(p.note ?? '')}</span>}
        {p.hasAudioNote && p.pointId && (
          <AudioNotePlayer matchId={matchId} pointId={p.pointId} durationMs={p.audioNoteDuration} />
        )}
        {!hasText && !p.hasAudioNote && !pique && !firstFaultPique ? '–' : null}
      </div>
    </td>
  );
}
