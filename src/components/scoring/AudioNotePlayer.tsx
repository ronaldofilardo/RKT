'use client';

import { useAudioNotePlayer } from './use-audio-note-player';
import { formatDuration } from './audio-note-player.logic';

interface AudioNotePlayerProps {
  matchId: string;
  pointId?: string;
  commentId?: string;
  durationMs?: number;
  token?: string | null;
}

export function AudioNotePlayer({ matchId, pointId, commentId, durationMs, token }: AudioNotePlayerProps) {
  const { isPlaying, isLoading, startAudioPlayback } = useAudioNotePlayer({ matchId, pointId, commentId, token });
  const label = durationMs ? `Nota de voz (${formatDuration(durationMs)})` : 'Nota de voz';

  return (
    <button
      type="button"
      onClick={startAudioPlayback}
      disabled={isLoading}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded text-xs text-telemetry-volt hover:opacity-80 transition-opacity font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue disabled:opacity-50"
      title={label}
    >
      {isLoading ? (
        <span aria-hidden="true" className="animate-spin w-3 h-3 border border-current border-t-transparent rounded-full" />
      ) : isPlaying ? (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
        </svg>
      ) : (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10a7 7 0 0 0 14 0" />
        <path d="M12 19v3" />
      </svg>
      {durationMs ? <span>{formatDuration(durationMs)}</span> : null}
    </button>
  );
}
