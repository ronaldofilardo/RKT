'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import type { TrainingCenter } from '../suporte/types';

interface EditarClubeModalGestorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ct: TrainingCenter;
  onSave: (data: {
    name: string;
    razaoSocial: string;
    telefone: string;
    email: string;
    legalRepName: string;
    legalRepEmail: string;
    legalRepPhone: string;
  }) => Promise<void>;
}

export function EditarClubeModalGestor({ open, onOpenChange, ct, onSave }: EditarClubeModalGestorProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: ct.name,
    razaoSocial: ct.legalName || '',
    telefone: ct.phone || '',
    email: ct.email || '',
    legalRepName: ct.legalRepName || '',
    legalRepEmail: ct.legalRepEmail || '',
    legalRepPhone: ct.legalRepPhone || '',
  });

  const handleChange = (key: string, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));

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

  const inputCls = 'w-full bg-telemetry-base border border-telemetry-border/30 text-telemetry-text-primary rounded-lg p-2.5 text-sm focus:border-telemetry-blue focus:outline-none focus:ring-2 focus:ring-telemetry-blue/30';

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title="Editar Minha Academia" subtitle={`CNPJ: ${ct.cnpj || '-'} (não editável)`} size="lg">
      {error && <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">{error}</div>}
      <form method="post" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1"><label htmlFor="clube-nome" className="text-sm font-medium text-telemetry-text-muted block">Nome da Academia</label><input id="clube-nome" type="text" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} className={inputCls} /></div>
        <div className="grid grid-cols-1 gap-3">
          <div><label htmlFor="clube-razao-social" className="text-sm font-medium text-telemetry-text-muted block mb-1">Razão Social</label><input id="clube-razao-social" type="text" value={formData.razaoSocial} onChange={(e) => handleChange('razaoSocial', e.target.value)} className={inputCls} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="clube-telefone" className="text-sm font-medium text-telemetry-text-muted block mb-1">Telefone</label><input id="clube-telefone" type="tel" value={formData.telefone} onChange={(e) => handleChange('telefone', e.target.value)} className={inputCls} /></div>
          <div><label htmlFor="clube-email" className="text-sm font-medium text-telemetry-text-muted block mb-1">E-mail institucional</label><input id="clube-email" type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} className={inputCls} /></div>
        </div>
        <div className="space-y-3 pt-4 border-t border-telemetry-border/20">
          <span className="text-sm font-medium text-telemetry-text-muted">Representante Legal</span>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="clube-rep-nome" className="text-sm font-medium text-telemetry-text-muted block mb-1">Nome completo</label><input id="clube-rep-nome" type="text" value={formData.legalRepName} onChange={(e) => handleChange('legalRepName', e.target.value)} className={inputCls} /></div>
            <div><label htmlFor="clube-rep-email" className="text-sm font-medium text-telemetry-text-muted block mb-1">E-mail</label><input id="clube-rep-email" type="email" value={formData.legalRepEmail} onChange={(e) => handleChange('legalRepEmail', e.target.value)} className={inputCls} /></div>
          </div>
          <div><label htmlFor="clube-rep-telefone" className="text-sm font-medium text-telemetry-text-muted block mb-1">Telefone</label><input id="clube-rep-telefone" type="tel" value={formData.legalRepPhone} onChange={(e) => handleChange('legalRepPhone', e.target.value)} className={inputCls} /></div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="button" onClick={() => onOpenChange(false)} className="text-sm text-telemetry-text-muted hover:text-telemetry-text-primary mr-2 px-3 py-2">Cancelar</button>
          <button type="submit" disabled={submitting} aria-busy={submitting} className="bg-telemetry-blue text-white font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 disabled:opacity-50 text-sm">{submitting ? 'Salvando...' : 'Salvar Alterações'}</button>
        </div>
      </form>
    </Modal>
  );
}
