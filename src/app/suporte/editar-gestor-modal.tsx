'use client';

import { useEffect, useState } from 'react';
import type { UserItem } from './types';

interface EditarGestorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserItem;
  onSave: (data: { name: string; cpf: string; isActive: boolean; canOperate: boolean }) => Promise<void> | void;
}

export function EditarGestorModal({ open, onOpenChange, user, onSave }: EditarGestorModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: user.name, cpf: user.cpf, isActive: user.isActive, canOperate: user.canOperate,
  });

  useEffect(() => {
    setFormData({ name: user.name, cpf: user.cpf, isActive: user.isActive, canOperate: user.canOperate });
    setError(null);
  }, [user, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSave(formData);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl shadow-2xl w-full max-w-lg p-6 m-4 text-telemetry-text-primary">
        <div className="flex justify-between items-start mb-4">
          <div><h2 className="text-xl font-bold text-telemetry-text-primary">Editar Gestor</h2><p className="text-xs text-telemetry-text-muted">CPF: {user.cpf}</p></div>
          <button type="button" onClick={() => onOpenChange(false)} className="text-telemetry-text-muted hover:text-telemetry-text-primary" aria-label="Fechar">✕</button>
        </div>
        {error && <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="gestor-nome" className="text-xs font-medium text-telemetry-text-secondary">Nome completo</label>
            <input id="gestor-nome" type="text" value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} className="w-full bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-lg p-2.5 text-sm text-telemetry-text-primary" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="gestor-email" className="text-xs font-medium text-telemetry-text-secondary">E-mail</label>
              <input id="gestor-email" type="email" value={user.email} disabled readOnly className="w-full bg-telemetry-elevated/20 border border-telemetry-border/20 rounded-lg p-2.5 text-sm text-telemetry-text-muted cursor-not-allowed" />
              <p className="text-[11px] text-telemetry-text-muted mt-1">E-mail não pode ser alterado</p>
            </div>
            <div>
              <label htmlFor="gestor-cpf" className="text-xs font-medium text-telemetry-text-secondary">CPF</label>
              <input id="gestor-cpf" type="text" value={formData.cpf} onChange={(e) => setFormData((p) => ({ ...p, cpf: e.target.value }))} className="w-full bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-lg p-2.5 text-sm text-telemetry-text-primary" />
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-telemetry-border/20">
            <span className="text-xs font-medium text-telemetry-text-secondary">Permissões</span>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={formData.isActive} onChange={() => setFormData((p) => ({ ...p, isActive: !p.isActive }))} className="w-4 h-4 accent-telemetry-blue rounded" />
              <label htmlFor="isActive" className="text-xs text-telemetry-text-secondary">Usuário ativo</label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="canOperate" checked={formData.canOperate} onChange={() => setFormData((p) => ({ ...p, canOperate: !p.canOperate }))} className="w-4 h-4 accent-telemetry-blue rounded" />
              <label htmlFor="canOperate" className="text-xs text-telemetry-text-secondary">Pode operar (anotar partidas)</label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="text-sm text-telemetry-text-muted hover:text-telemetry-text-primary px-3 py-2">Cancelar</button>
            <button type="submit" disabled={submitting} aria-busy={submitting} className="bg-telemetry-blue hover:bg-telemetry-blue-light text-white font-semibold py-2 px-5 rounded-lg disabled:opacity-50 text-sm">{submitting ? 'Salvando...' : 'Salvar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
