'use client';

import type { TrainingCenter } from '../suporte/types';
import { maskCpf } from '@/core/athlete/cpf';

export function ClubDadosInfoGrid({ club }: { club: TrainingCenter }) {
  const addr = club.address || {};
  const addrText = [addr.rua, addr.numero, addr.bairro, addr.cidade, addr.estado, addr.cep].filter(Boolean).join(', ');

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase">Nome Fantasia</p><p className="text-sm text-telemetry-text-primary">{club.name}</p></div>
        <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase">Razão Social</p><p className="text-sm text-telemetry-text-primary">{club.legalName || '-'}</p></div>
        <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase">CNPJ</p><div className="flex items-center gap-2"><p className="text-sm text-telemetry-text-primary">{club.cnpj || '-'}</p><span className="px-2 py-0.5 rounded text-xs font-medium bg-telemetry-elevated text-telemetry-text-muted">Não editável</span></div></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase">Telefone</p><p className="text-sm text-telemetry-text-primary">{club.phone || '-'}</p></div>
        <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase">E-mail</p><p className="text-sm text-telemetry-text-primary">{club.email || '-'}</p></div>
      </div>
      <div className="bg-telemetry-elevated/50 rounded-lg p-4"><p className="text-xs font-medium text-telemetry-text-muted uppercase mb-1">Endereço da Academia</p><p className="text-sm text-telemetry-text-muted">{addrText || '-'}</p></div>
      <div className="bg-telemetry-elevated/50 rounded-lg p-4">
        <p className="text-xs font-medium text-telemetry-text-muted uppercase mb-2">Representante Legal</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-telemetry-text-muted">
          <p><span className="font-medium text-telemetry-text-muted">Nome:</span> {club.legalRepName || '-'}</p>
          <p><span className="font-medium text-telemetry-text-muted">CPF:</span> {club.legalRepCpf ? maskCpf(club.legalRepCpf) : '-'}</p>
          <p><span className="font-medium text-telemetry-text-muted">Telefone:</span> {club.legalRepPhone || '-'}</p>
          <p><span className="font-medium text-telemetry-text-muted">E-mail:</span> {club.legalRepEmail || '-'}</p>
        </div>
      </div>
    </>
  );
}
