'use client';

import type { AcceptedLinkSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { CheckIcon } from '@/components/ui/status-icons';

export function DependentAcceptedLinks({ links }: { links?: AcceptedLinkSummary[] }) {
  if (!links || links.length === 0) return null;

  return (
    <Card padding="sm" className="bg-telemetry-elevated/20 border-telemetry-border/20 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-telemetry-text-primary">Solicitações de Vínculo Aceitas</p>
        <Badge variant="success" size="sm">
          {links.length} ativo(s)
        </Badge>
      </div>
      <ul className="space-y-1.5">
        {links.map((item) => (
          <li key={item.id} className="flex items-center justify-between text-xs text-telemetry-text-muted gap-2">
            <span className="inline-flex items-center gap-1.5">
              <CheckIcon className="w-3.5 h-3.5 text-telemetry-volt shrink-0" />
              <span>
                {item.kind === 'COACH' ? 'Treinador' : 'Clube'}: <strong className="text-telemetry-text-primary">{item.name}</strong>
              </span>
            </span>
            <span>Aceito em {new Date(item.since).toLocaleDateString('pt-BR')}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
