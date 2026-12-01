'use client';

import { useMemo } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import type { CoachItem } from './types';
import { EditarTreinadorModal } from './editar-treinador-modal';
import { LinkCopyModal } from './link-copy-modal';
import { CoachRow } from './coach-row';
import { CoachMobileCard } from './coach-mobile-card';
import { useCoachesTableHandlers } from './use-coaches-table';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface CoachesTableProps {
  coaches: CoachItem[];
  selectedIds: string[];
  isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onCreateCoach: () => void;
  onRefresh?: () => void;
}

export function CoachesTable({
  coaches, selectedIds, isReadOnly = false, onSelectChange, onSelectAll, onCreateCoach, onRefresh,
}: CoachesTableProps) {
  const isMobile = useIsMobile();
  const {
    editing, setEditing, linkData, setLinkData,
    coachToDelete, setCoachToDelete, deleting, confirmDelete,
    handleGenerateLink, handleSave, handleToggleCanInsertAthletes, handleDelete,
  } = useCoachesTableHandlers({ onRefresh });

  const allSelected = useMemo(
    () => coaches.length > 0 && coaches.every((c) => selectedIds.includes(c.user.id)),
    [coaches, selectedIds],
  );

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Treinadores do Clube</h2>
        <button
          type="button" onClick={onCreateCoach} disabled={isReadOnly}
          title={isReadOnly ? 'Clube em modo consulta' : undefined}
          className="bg-telemetry-blue text-white font-semibold py-2 px-4 rounded-lg hover:bg-telemetry-blue/90 disabled:opacity-40 disabled:cursor-not-allowed text-sm self-start sm:self-auto"
        >
          Novo Treinador
        </button>
      </div>

      {coaches.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">Nenhum treinador cadastrado no clube.</p>
        </div>
      ) : isMobile ? (
        <div className="space-y-3">
          {coaches.map((c) => <CoachMobileCard key={c.user.id} coach={c} selected={selectedIds.includes(c.user.id)} onSelect={(chk) => onSelectChange(c.user.id, chk)} onEdit={() => setEditing(c)} onGenerateLink={() => handleGenerateLink(c)} onToggleCanInsertAthletes={(chk) => handleToggleCanInsertAthletes(c, chk)} onDelete={() => handleDelete(c)} />)}
        </div>
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-telemetry-border/40 text-xs font-semibold uppercase tracking-wider text-telemetry-text-muted">
                <th className="px-3 pb-3 pt-3 w-10">
                  <input id="treinadores-select-all" type="checkbox" aria-label="Selecionar todos" checked={allSelected} onChange={(e) => onSelectAll(e.target.checked)} className="w-4 h-4 text-telemetry-blue border-telemetry-border rounded" />
                </th>
                <th className="px-3 pb-3 pt-3">Nome</th>
                <th className="px-3 pb-3 pt-3">CPF</th>
                <th className="px-3 pb-3 pt-3">E-mail</th>
                <th className="px-3 pb-3 pt-3">Ingresso</th>
                <th className="px-3 pb-3 pt-3">Status</th>
                <th className="px-3 pb-3 pt-3 text-center">Inserir Atletas</th>
                <th className="px-3 pb-3 pt-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/20">
              {coaches.map((c) => (
                <CoachRow key={c.user.id} coach={c} selected={selectedIds.includes(c.user.id)} onSelect={(chk) => onSelectChange(c.user.id, chk)} onEdit={() => setEditing(c)} onGenerateLink={() => handleGenerateLink(c)} onToggleCanInsertAthletes={(chk) => handleToggleCanInsertAthletes(c, chk)} onDelete={() => handleDelete(c)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <EditarTreinadorModal
          open={Boolean(editing)}
          onOpenChange={(op) => !op && setEditing(null)}
          treinador={{ id: editing.user.id, name: editing.user.name, cpf: editing.user.cpf, email: editing.user.email, birthDate: '' }}
          onSave={handleSave}
        />
      )}
      <LinkCopyModal open={linkData.open} onOpenChange={(op) => setLinkData((prev) => ({ ...prev, open: op }))} title="Link de Redefinição de Senha" recipientName={linkData.name} token={linkData.token} expiresAt={linkData.expiresAt} />
      <ConfirmAlertDialog
        open={Boolean(coachToDelete)}
        title="Excluir treinador?"
        description={coachToDelete ? `Excluir o treinador "${coachToDelete.user.name}"? Esta ação é irreversível para a listagem ativa.` : ''}
        confirmLabel="Excluir"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setCoachToDelete(null)}
      />
    </div>
  );
}
