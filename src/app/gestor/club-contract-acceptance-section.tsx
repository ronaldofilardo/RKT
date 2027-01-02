'use client';

import { maskCpf } from '@/core/athlete/cpf';

export interface ContractAcceptance {
  accepted: boolean;
  acceptedAt: string | null;
  documentVersion: string | null;
  currentVersion: string;
  legalRepName: string | null;
  legalRepCpf: string | null;
  ipHash: string | null;
  userAgent: string | null;
}

function formatDateTime(isoString: string | null) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ClubContractAcceptanceSection({ acceptance }: { acceptance: ContractAcceptance }) {
  return (
    <section className="rounded-xl border border-telemetry-border/10 bg-telemetry-elevated/50 p-4 space-y-3">
      <h2 className="text-lg font-semibold text-telemetry-text-primary mb-2">Aceite do Contrato A.1</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">Status</p>
          <p className="text-telemetry-text-primary font-medium">
            {acceptance.accepted ? 'Aceito ✓' : 'Pendente'}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">Data e Hora do Aceite</p>
          <p className="text-telemetry-text-primary">{formatDateTime(acceptance.acceptedAt)}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">Versão do Contrato</p>
          <p className="text-telemetry-text-primary">{acceptance.documentVersion || acceptance.currentVersion || 'A.1'}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">IP do Aceite (hash)</p>
          <p className="text-telemetry-text-primary font-mono text-xs">{acceptance.ipHash ? `${acceptance.ipHash.slice(0, 16)}...` : '—'}</p>
        </div>
        <div className="sm:col-span-2 lg:col-span-2">
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">Representante que Aceitou</p>
          <p className="text-telemetry-text-primary">
            {acceptance.legalRepName || '—'} {acceptance.legalRepCpf ? `(${maskCpf(acceptance.legalRepCpf)})` : ''}
          </p>
        </div>
        <div className="sm:col-span-2 lg:col-span-2">
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">User-Agent</p>
          <p className="text-telemetry-text-muted font-mono text-xs truncate">{acceptance.userAgent || '—'}</p>
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <p className="text-xs font-medium text-telemetry-text-muted uppercase">Usuário que Assinou</p>
          <p className="text-telemetry-text-muted">
            {acceptance.accepted
              ? `${acceptance.legalRepName || 'Representante registrado'} (CPF registrado no aceite: ${acceptance.legalRepCpf ? maskCpf(acceptance.legalRepCpf) : '—'})`
              : 'Nenhum aceite registrado até o momento.'}
          </p>
        </div>
      </div>
    </section>
  );
}
