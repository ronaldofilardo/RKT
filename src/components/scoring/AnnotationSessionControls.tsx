'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckIcon, ClockIcon, PauseIcon, RadioIcon } from '@/components/ui/status-icons';

interface AnnotationSessionControlsProps {
  sessionId: string;
  isActive: boolean;
  endorsedBy: string | null | undefined;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
}

export function AnnotationSessionControls({
  sessionId, isActive, endorsedBy, onStart, onPause, onEnd,
}: AnnotationSessionControlsProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={isActive ? 'success' : 'warning'} size="md">
          {isActive ? <RadioIcon className="w-3.5 h-3.5" /> : <PauseIcon className="w-3.5 h-3.5" />}
          <span>{isActive ? 'AO VIVO' : 'PAUSADA'}</span>
        </Badge>
        {!isActive && (
          endorsedBy ? (
            <Badge variant="success" size="md">
              <CheckIcon className="w-3.5 h-3.5" />
              <span>Endossada por {endorsedBy}</span>
            </Badge>
          ) : (
            <Badge variant="warning" size="md">
              <ClockIcon className="w-3.5 h-3.5" />
              <span>Aguardando endosso</span>
            </Badge>
          )
        )}
        <span className="text-xs text-telemetry-text-muted">Sessão: {sessionId.slice(0, 8)}...</span>
      </div>
      <div className="flex items-center gap-2">
        {isActive ? (
          <Button size="sm" variant="secondary" onClick={onPause}>Pausar</Button>
        ) : (
          <Button size="sm" variant="primary" onClick={onStart}>Retomar</Button>
        )}
        <Button size="sm" variant="ghost" onClick={onEnd}>Encerrar</Button>
      </div>
    </div>
  );
}
