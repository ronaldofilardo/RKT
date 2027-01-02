'use client';

import { Badge } from '@/components/ui/badge';
import { CheckIcon, ClockIcon } from '@/components/ui/status-icons';

export interface AutorizacaoItem {
  id: string;
  playerName: string;
  guardianName: string;
  relation: string;
  requestedAt: string;
  consents: {
    DATA: boolean;
    BROADCAST: boolean;
    STATS: boolean;
  };
}

function ConsentIcon({ value }: { value: boolean }) {
  return value ? (
    <Badge variant="success" size="sm" aria-label="Autorizado">
      <CheckIcon className="w-3.5 h-3.5" />
    </Badge>
  ) : (
    <Badge variant="danger" size="sm" aria-label="Não autorizado">
      <ClockIcon className="w-3.5 h-3.5" />
    </Badge>
  );
}

/** Tabela de aceites de responsáveis para atletas menores do clube. */
export function ClubAutorizacoesTable({ items }: { items: AutorizacaoItem[] }) {
  return (
    <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-telemetry-elevated/30 border-b border-telemetry-border/20 text-telemetry-text-muted">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-telemetry-text-primary">Atleta</th>
              <th className="text-left px-4 py-3 font-semibold text-telemetry-text-primary">Responsável</th>
              <th className="text-left px-4 py-3 font-semibold text-telemetry-text-primary">Parentesco</th>
              <th className="text-left px-4 py-3 font-semibold text-telemetry-text-primary">Data</th>
              <th className="text-center px-4 py-3 font-semibold text-telemetry-text-primary">Dados</th>
              <th className="text-center px-4 py-3 font-semibold text-telemetry-text-primary">Transmissão</th>
              <th className="text-center px-4 py-3 font-semibold text-telemetry-text-primary">Estatísticas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-telemetry-border/10">
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-telemetry-text-muted">
                  Nenhuma autorização encontrada.
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-telemetry-elevated/20">
                <td className="px-4 py-3 font-medium text-telemetry-text-primary">{item.playerName}</td>
                <td className="px-4 py-3 text-telemetry-text-muted">{item.guardianName}</td>
                <td className="px-4 py-3 text-telemetry-text-muted capitalize">{item.relation.toLowerCase()}</td>
                <td className="px-4 py-3 tabular-nums text-telemetry-text-muted">
                  {new Date(item.requestedAt).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-4 py-3 text-center"><ConsentIcon value={item.consents.DATA} /></td>
                <td className="px-4 py-3 text-center"><ConsentIcon value={item.consents.BROADCAST} /></td>
                <td className="px-4 py-3 text-center"><ConsentIcon value={item.consents.STATS} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
