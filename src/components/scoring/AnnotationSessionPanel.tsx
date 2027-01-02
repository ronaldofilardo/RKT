'use client';

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';
import { listSessions } from '@/services/annotationSessionService';
import type { AnnotationSession, AnnotationEndorsement } from '@/schemas/contracts';
import { AnnotationSessionControls } from './AnnotationSessionControls';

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
    <div className="bg-telemetry-elevated border-t border-telemetry-border/10 px-4 py-3">
      <AnnotationSessionControls
        sessionId={sessionId}
        isActive={isActive}
        endorsedBy={endorsedBy}
        onStart={onStart}
        onPause={onPause}
        onEnd={onEnd}
      />
    </div>
  );
}
