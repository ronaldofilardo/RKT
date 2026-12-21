'use client';

import { useEffect, useState } from 'react';
import type { TrainingCenter } from '../suporte/types';
import { EditarClubeModalGestor } from './editar-clube-modal-gestor';
import { ClubCloseAccountSection } from './club-close-account-section';
import {
  ClubContractAcceptanceSection,
  type ContractAcceptance,
} from './club-contract-acceptance-section';
import { ClubDadosInfoGrid } from './club-dados-info-grid';

interface ClubDadosProps {
  club: TrainingCenter;
  onEdit: () => void;
  onReload: () => void;
  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
}

/** Sub-aba Dados do Clube — informações cadastrais, representante e contrato. */
export function ClubDados({ club, onEdit, onReload, editOpen, setEditOpen }: ClubDadosProps) {
  const [acceptance, setAcceptance] = useState<ContractAcceptance | null>(null);

  useEffect(() => {
    const fetchAcceptance = async () => {
      try {
        const res = await fetch('/api/legal/accept?documentKey=A1_CLUBE_v1');
        if (res.ok) setAcceptance(await res.json());
      } catch {
        // Ignore errors
      }
    };
    fetchAcceptance();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Dados do Clube</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.open('/api/gestor/contract', '_blank')}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-telemetry-border/40 text-telemetry-text-muted hover:text-telemetry-text-primary hover:border-telemetry-border transition-colors"
          >
            Baixar Contrato (A.1)
          </button>
          <button onClick={onEdit} className="text-sm text-telemetry-blue hover:underline font-medium">
            Editar dados do clube
          </button>
        </div>
      </div>

      {acceptance?.accepted && <ClubContractAcceptanceSection acceptance={acceptance} />}
      <ClubDadosInfoGrid club={club} />

      <section className="rounded-xl border border-white/10 bg-telemetry-elevated p-4 space-y-3">
        <h2 className="text-lg font-semibold text-telemetry-text-primary mb-4">Gestores Adicionais</h2>
        <p className="text-sm text-telemetry-text-muted mb-4">Convide co-gestores para gerenciar este clube junto com você.</p>
        <div className="bg-telemetry-card rounded-lg p-4 border border-telemetry-border/20">
          <p className="text-sm text-telemetry-text-muted">Funcionalidade de convite de co-gestores disponível em breve.</p>
        </div>
      </section>

      <ClubCloseAccountSection
        clubName={club.name}
        closureStatus={club.closureStatus}
        closureRequestedAt={club.closureRequestedAt}
        onClosed={onReload}
      />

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
