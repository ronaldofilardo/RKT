'use client';

import type { TrainingCenter } from '../suporte/types';
import { EditarClubeModalGestor } from './editar-clube-modal-gestor';

interface ClubDadosProps {
  club: TrainingCenter;
  onEdit: () => void;
  onReload: () => void;
  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
}

/** Sub-aba Dados do Clube — informações cadastrais, representante e contrato. */
export function ClubDados({ club, onEdit, onReload, editOpen, setEditOpen }: ClubDadosProps) {
  const addr = club.address || {};
  const addrText = [addr.rua, addr.numero, addr.bairro, addr.cidade, addr.estado, addr.cep].filter(Boolean).join(', ');

  const handleDownloadContract = () => {
    window.open('/api/gestor/contract', '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Dados do Clube</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadContract}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-telemetry-border/40 text-telemetry-text-muted hover:text-telemetry-text-primary hover:border-telemetry-border transition-colors"
          >
            Baixar Contrato
          </button>
          <button onClick={onEdit} className="text-sm text-telemetry-blue hover:underline font-medium">
            Editar dados do clube
          </button>
        </div>
      </div>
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
          <p><span className="font-medium text-telemetry-text-muted">CPF:</span> {club.legalRepCpf || '-'}</p>
          <p><span className="font-medium text-telemetry-text-muted">Telefone:</span> {club.legalRepPhone || '-'}</p>
          <p><span className="font-medium text-telemetry-text-muted">E-mail:</span> {club.legalRepEmail || '-'}</p>
        </div>
      </div>

      <section className="rounded-xl border border-white/10 bg-telemetry-elevated p-4 space-y-3">
        <h2 className="text-lg font-semibold text-telemetry-text-primary mb-4">Gestores Adicionais</h2>
        <p className="text-sm text-telemetry-text-muted mb-4">Convide co-gestores para gerenciar este clube junto com você.</p>
        <div className="bg-telemetry-card rounded-lg p-4 border border-telemetry-border/20">
          <p className="text-sm text-telemetry-text-muted">Funcionalidade de convite de co-gestores disponível em breve.</p>
        </div>
      </section>

      {editOpen && (
        <EditarClubeModalGestor
          open={editOpen}
          onOpenChange={setEditOpen}
          ct={club}
          onSave={async (data) => {
            const res = await fetch('/api/gestor/club', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            if (!res.ok) throw new Error('Falha ao salvar alterações');
            setEditOpen(false);
            onReload();
          }}
        />
      )}
    </div>
  );
}
