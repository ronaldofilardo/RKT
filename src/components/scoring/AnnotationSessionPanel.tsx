'use client';

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';
import { listSessions } from '@/services/annotationSessionService';
import type { AnnotationSession, AnnotationEndorsement } from '@/schemas/contracts';

interface AnnotationSessionPanelProps {
  sessionId: string | null;
  matchId: string;
  isActive: boolean;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  annotatorCount: number;
}

export function AnnotationSessionPanel({ sessionId, matchId, isActive, onStart, onPause, onEnd, annotatorCount: _annotatorCount }: AnnotationSessionPanelProps) {
  const [endorsements, setEndorsements] = useState<AnnotationEndorsement[]>([]);

  useEffect(() => {
    if (!sessionId || isActive) {
      setEndorsements([]);
      return;
    }

    let cancelled = false;
    let inFlight = false;
    const poll = async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const sessions = await listSessions(matchId);
        if (cancelled) return;
        const current = sessions.find((s: AnnotationSession) => s.id === sessionId);
        if (current?.endorsements) {
          setEndorsements(current.endorsements);
        }
      } catch (error) {
        logger.warn('[ANNOTATION PANEL] Falha ao atualizar endorsements; mantendo dados anteriores:', error);
      } finally {
        inFlight = false;
      }
    };

    poll();
    const id = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [sessionId, matchId, isActive]);

  if (!sessionId) return null;

  const endorsedBy = endorsements.length > 0 ? endorsements[0].endorsedBy?.name : null;

  return (
    <div className="bg-telemetry-elevated border-t border-white/10 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              isActive
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            }`}
          >
            {isActive ? '🔴 AO VIVO' : '⏸️ PAUSADA'}
          </span>
          {!isActive && (
            endorsedBy ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300">
                ✅ Endossada por {endorsedBy}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-300">
                ⏳ Aguardando endosso
              </span>
            )
          )}
          <span className="text-xs text-telemetry-text-muted">Sessão: {sessionId.slice(0, 8)}...</span>
        </div>
        <div className="flex items-center gap-2">
          {isActive ? (
            <button onClick={onPause} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors">
              Pausar
            </button>
          ) : (
            <button onClick={onStart} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200 transition-colors">
              Retomar
            </button>
          )}
          <button onClick={onEnd} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 text-telemetry-text-muted hover:bg-gray-200 transition-colors">
            Encerrar
          </button>
        </div>
      </div>
    </div>
  );
}