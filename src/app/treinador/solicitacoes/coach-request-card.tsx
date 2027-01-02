'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface CoachPendingRequest {
  id: string;
  playerId: string;
  playerName: string;
  age?: number | null;
  isMinor: boolean;
  isSelfRequest: boolean;
  relation: string;
  guardianName: string;
  consents: { DATA: boolean; BROADCAST: boolean; STATS: boolean };
  requestedAt: string;
}

interface CoachRequestCardProps {
  request: CoachPendingRequest;
  submittingId: string | null;
  onDecision: (id: string, decision: 'ACCEPT' | 'REJECT') => void;
}

export function CoachRequestCard({ request: req, submittingId, onDecision }: CoachRequestCardProps) {
  const isBusy = submittingId === req.id;
  const missingDataConsent = req.isMinor && !req.consents.DATA;

  return (
    <Card padding="md" className="border-telemetry-border/30 sm:p-4 space-y-3">
      <div className="flex justify-between items-start gap-2">
        <div>
          <h3 className="font-bold text-sm text-telemetry-text-primary">{req.playerName}</h3>
          <p className="text-xs text-telemetry-text-muted">
            {req.isSelfRequest
              ? 'Solicitação direta de atleta (maior de idade)'
              : `${req.age ? `${req.age} anos` : 'Menor'} • Solicitado por ${req.guardianName} (${req.relation})`}
          </p>
        </div>
        <Badge variant="warning" size="sm">Pendente</Badge>
      </div>

      {req.isMinor && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          <Badge variant={req.consents.DATA ? 'success' : 'warning'} size="sm">
            {req.consents.DATA ? 'DATA (Ativo)' : 'DATA pendente pelo responsável'}
          </Badge>
          {req.consents.BROADCAST && <Badge variant="info" size="sm">BROADCAST</Badge>}
          {req.consents.STATS && <Badge variant="success" size="sm">STATS</Badge>}
        </div>
      )}

      <div className="pt-2 border-t border-telemetry-border/20 flex gap-2 justify-end">
        <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => onDecision(req.id, 'REJECT')} className="text-telemetry-error border-telemetry-error/30 hover:bg-telemetry-error/10">
          Recusar
        </Button>
        <Button
          size="sm"
          variant="volt"
          disabled={isBusy || missingDataConsent}
          title={missingDataConsent ? 'Aguardando consentimento DATA do responsável' : undefined}
          onClick={() => onDecision(req.id, 'ACCEPT')}
        >
          {isBusy ? 'Processando...' : 'Aceitar vínculo'}
        </Button>
      </div>
    </Card>
  );
}
