'use client';

import { useCallback, useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/Toast';
import { isGrantedGuardianPlanTier, type ExemptionRevokeMode, type ExemptionTargetType } from '@/core/billing/exemption-policy.types';
import { fetchTargetExemptions, grantExemptionApi, revokeExemptionApi, type TargetExemptionsResponse } from './exemptions.api';
import { ExemptionActiveCards } from './exemption-active-cards';
import { ExemptionFormFields, type ExemptionFormState } from './exemption-form-fields';
import { ExemptionModalHistorySection } from './exemption-modal-history-section';
import { buildGrantExemptionPayload, INITIAL_EXEMPTION_FORM } from './gerenciar-isencao.logic';

interface GerenciarIsencaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: ExemptionTargetType;
  targetId: string;
  targetName: string;
  onChanged?: () => void;
}

export function GerenciarIsencaoModal({
  open, onOpenChange, targetType, targetId, targetName, onChanged,
}: GerenciarIsencaoModalProps) {
  const [data, setData] = useState<TargetExemptionsResponse | null>(null);
  const [form, setForm] = useState<ExemptionFormState>(INITIAL_EXEMPTION_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetchTargetExemptions(targetType, targetId);
      setData(res);
      const existingPlan = res.accessGrant?.grantedPlanTier;
      const defaultPlan = isGrantedGuardianPlanTier(existingPlan) ? existingPlan : (res.targetProfile?.isBasicGuardian ? 'RESPONSAVEL_PRO' : '');
      if (defaultPlan) setForm((prev) => ({ ...prev, grantedPlanTier: prev.grantedPlanTier || defaultPlan }));
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao carregar isenções'); }
  }, [targetType, targetId]);

  useEffect(() => {
    if (!open) return;
    setForm(INITIAL_EXEMPTION_FORM);
    setData(null);
    void load();
  }, [open, targetType, targetId, load]);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await grantExemptionApi(buildGrantExemptionPayload(targetType, targetId, form));
      toast({ type: 'success', message: `Política de isenção salva para ${targetName}.` });
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar isenção');
    } finally { setBusy(false); }
  };

  const handleRevoke = async (exemptionId: string, revokeMode: ExemptionRevokeMode, revokeReason?: string) => {
    setBusy(true); setError(null);
    try {
      await revokeExemptionApi(exemptionId, { revokeMode, revokeReason });
      toast({ type: 'success', message: revokeMode === 'END_OF_CYCLE' ? 'Renovação desabilitada ao fim do ciclo atual.' : 'Isenção encerrada imediatamente.' });
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao encerrar isenção');
    } finally { setBusy(false); }
  };

  if (!open) return null;
  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title="Política de Isenção" subtitle={targetName} size="lg">
      {error && <div role="alert" className="mb-3 p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs">{error}</div>}
      <div className="space-y-4">
        <ExemptionActiveCards data={data} busy={busy} onRevoke={(id, mode, reason) => void handleRevoke(id, mode, reason)} />
        <form method="post" onSubmit={handleGrant} className="space-y-4">
          <ExemptionFormFields form={form} targetProfile={data?.targetProfile} onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))} />
          {Boolean((data?.accessGrant && (form.timeEnabled || form.matchesEnabled)) || (data?.feeDiscount && form.discountEnabled)) && (
            <p className="text-[11px] text-telemetry-alert">Atenção: aplicar esta política substituirá a isenção ativa na(s) mesma(s) camada(s).</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="px-4 py-2 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Fechar</button>
            <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold rounded-xl bg-telemetry-blue text-white hover:opacity-90 disabled:opacity-50">{busy ? 'Salvando...' : 'Aplicar Política'}</button>
          </div>
        </form>
        <ExemptionModalHistorySection history={data?.history ?? []} />
      </div>
    </Modal>
  );
}
