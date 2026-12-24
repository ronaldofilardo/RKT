'use client';

import { useState } from 'react';
import type { TrainingCenter } from './types';

interface EditarClubeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ct: TrainingCenter;
  onSave: (data: { name: string; slug: string; razaoSocial: string; telefone: string; email: string; legalRepName: string; legalRepEmail: string; legalRepPhone: string }) => void;
}

function ClubeInputField({
  id, label, type = 'text', value, hasError, onChange,
}: { id: string; label: string; type?: string; value: string; hasError: boolean; onChange: (val: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-telemetry-text-secondary">{label}</label>
      <input
        id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-lg p-2.5 text-sm text-telemetry-text-primary ${hasError ? 'border-telemetry-error' : ''}`}
      />
    </div>
  );
}

export function EditarClubeModal({ open, onOpenChange, ct, onSave }: EditarClubeModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: ct.name, slug: ct.slug, razaoSocial: ct.legalName || '', telefone: ct.phone || '',
    email: ct.email || '', legalRepName: ct.legalRepName || '', legalRepEmail: ct.legalRepEmail || '', legalRepPhone: ct.legalRepPhone || '',
  });
  const handleChange = (key: string, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setFieldError(null); setSubmitting(true);
    try { onSave(formData); setSubmitting(false); onOpenChange(false); } catch {
      setError('Não foi possível salvar. Tente novamente.'); setSubmitting(false);
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl shadow-2xl w-full max-w-lg p-6 m-4 text-telemetry-text-primary">
        <div className="flex justify-between items-start mb-6">
          <div><h2 className="text-xl font-bold text-telemetry-text-primary">Editar Academia</h2><p className="text-sm text-telemetry-text-muted">CNPJ: {ct.cnpj || '-'} (não editável)</p></div>
          <button onClick={() => onOpenChange(false)} className="text-telemetry-text-muted hover:text-telemetry-text-primary">✕</button>
        </div>
        {error && <div className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <ClubeInputField id="clube-suporte-nome" label="Nome da Academia" value={formData.name} hasError={fieldError === 'name'} onChange={(v) => handleChange('name', v)} />
          <div className="grid grid-cols-1 gap-3">
            <ClubeInputField id="clube-suporte-slug" label="Slug" value={formData.slug} hasError={fieldError === 'slug'} onChange={(v) => handleChange('slug', v)} />
            <ClubeInputField id="clube-suporte-razao-social" label="Razão Social" value={formData.razaoSocial} hasError={fieldError === 'razaoSocial'} onChange={(v) => handleChange('razaoSocial', v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ClubeInputField id="clube-suporte-telefone" label="Telefone" type="tel" value={formData.telefone} hasError={fieldError === 'telefone'} onChange={(v) => handleChange('telefone', v)} />
            <ClubeInputField id="clube-suporte-email" label="E-mail institucional" type="email" value={formData.email} hasError={fieldError === 'email'} onChange={(v) => handleChange('email', v)} />
          </div>
          <div className="space-y-3 pt-4 border-t border-telemetry-border/20">
            <span className="text-sm font-medium text-telemetry-text-secondary">Representante Legal</span>
            <div className="grid grid-cols-2 gap-3">
              <ClubeInputField id="clube-suporte-rep-nome" label="Nome completo" value={formData.legalRepName} hasError={fieldError === 'legalRepName'} onChange={(v) => handleChange('legalRepName', v)} />
              <ClubeInputField id="clube-suporte-rep-email" label="E-mail" type="email" value={formData.legalRepEmail} hasError={fieldError === 'legalRepEmail'} onChange={(v) => handleChange('legalRepEmail', v)} />
            </div>
            <ClubeInputField id="clube-suporte-rep-telefone" label="Telefone" type="tel" value={formData.legalRepPhone} hasError={fieldError === 'legalRepPhone'} onChange={(v) => handleChange('legalRepPhone', v)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="text-sm text-telemetry-text-muted hover:text-telemetry-text-primary px-4 py-2">Cancelar</button>
            <button type="submit" disabled={submitting} className="bg-telemetry-blue hover:bg-telemetry-blue-light text-white font-semibold py-2.5 px-6 rounded-lg disabled:opacity-50">{submitting ? 'Salvando...' : 'Salvar Alterações'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
