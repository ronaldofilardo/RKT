'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface ClubOption {
  id: string;
  kind: 'CT' | 'COACH';
  name: string;
  city: string | null;
  state: string | null;
  linkStatus: string | null;
}

interface ClubRequestItemProps {
  club: ClubOption;
  submitting: boolean;
  hasPending?: boolean;
  onRequest: (targetId: string, kind: 'CT' | 'COACH') => void;
}

export function ClubRequestItem({ club, submitting, hasPending = false, onRequest }: ClubRequestItemProps) {
  return (
    <li>
      <Card padding="md" className="border-telemetry-border/20 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-sm text-telemetry-text-primary">{club.name}</p>
            <Badge variant="neutral" size="sm">
              {club.kind === 'COACH' ? 'Treinador' : 'Clube'}
            </Badge>
          </div>
          {(club.city || club.state) && (
            <p className="text-xs text-telemetry-text-muted">{[club.city, club.state].filter(Boolean).join(' - ')}</p>
          )}
        </div>
        {club.linkStatus === 'ACTIVE' ? (
          <Badge variant="success" size="md" className="self-start sm:self-center shrink-0">Vinculado</Badge>
        ) : club.linkStatus === 'PENDING' ? (
          <Badge variant="warning" size="md" className="self-start sm:self-center shrink-0">Solicitação pendente</Badge>
        ) : (
          <Button
            size="sm"
            variant="primary"
            disabled={submitting || hasPending}
            title={hasPending ? 'Você já possui uma solicitação pendente aguardando aprovação.' : undefined}
            onClick={() => onRequest(club.id, club.kind)}
            className="w-full sm:w-auto shrink-0 whitespace-nowrap"
          >
            {submitting ? 'Enviando...' : 'Solicitar vínculo'}
          </Button>
        )}
      </Card>
    </li>
  );
}
