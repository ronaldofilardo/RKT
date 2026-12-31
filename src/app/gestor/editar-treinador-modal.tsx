'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
import { maskCpf } from '@/lib/validators/masks';

interface EditarTreinadorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  treinador?: {
    id: string;
    name: string;
    cpf: string;
    email: string;
    birthDate: string;
  };
  onSave: (data: { name: string; cpf: string; birthDate: string; email: string }) => Promise<void> | void;
}

export function EditarTreinadorModal({ open, onOpenChange, treinador, onSave }: EditarTreinadorModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: treinador?.name || '',
    cpf: treinador?.cpf || '',
    birthDate: treinador?.birthDate || '',
    email: treinador?.email || '',
  });

  useEffect(() => {
    if (treinador) {
      setFormData({
        name: treinador.name || '',
        cpf: treinador.cpf || '',
        birthDate: treinador.birthDate ? treinador.birthDate.slice(0, 10) : '',
        email: treinador.email || '',
      });
    }
  }, [treinador]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSave(formData);
      setSubmitting(false);
      onOpenChange(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível salvar. Tente novamente.';
      const match = msg.match(/^([a-zA-Z]+):/);
      setFieldError(match ? match[1] : null);
      setError(msg);
      setSubmitting(false);
    }
  }

  if (!open) return null;

  const inputCls = (field: string) => `w-full bg-telemetry-base border text-telemetry-text-primary rounded-lg p-2.5 text-sm focus:border-telemetry-blue focus:outline-none focus:ring-2 focus:ring-telemetry-blue/30 ${fieldError === field ? 'border-telemetry-error' : 'border-telemetry-border/30'}`;

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title={treinador ? 'Editar Treinador' : 'Novo Treinador'} size="md">
      {error && <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">{error}</div>}
      <form method="post" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="editar-treinador-nome" className="text-xs font-medium text-telemetry-text-muted block mb-1">Nome completo</label>
          <input id="editar-treinador-nome" type="text" required value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} className={inputCls('name')} />
        </div>
        <div>
          <label htmlFor="editar-treinador-cpf" className="text-xs font-medium text-telemetry-text-muted block mb-1">CPF</label>
          <input id="editar-treinador-cpf" type="text" required value={formData.cpf} onChange={(e) => setFormData((p) => ({ ...p, cpf: maskCpf(e.target.value) }))} className={inputCls('cpf')} />
        </div>
        <div>
          <label htmlFor="editar-treinador-email" className="text-xs font-medium text-telemetry-text-muted block mb-1">E-mail</label>
          <input id="editar-treinador-email" type="email" required value={formData.email} onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))} className={inputCls('email')} />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-telemetry-border/20">
          <button type="button" onClick={() => onOpenChange(false)} className="text-sm text-telemetry-text-muted hover:text-telemetry-text-primary px-3 py-2">Cancelar</button>
          <button type="submit" disabled={submitting} className="bg-telemetry-blue text-white font-semibold py-2 px-5 rounded-xl hover:opacity-90 disabled:opacity-50 text-sm">{submitting ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  );
}
