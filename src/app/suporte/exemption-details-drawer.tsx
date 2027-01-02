'use client';

import { useEffect, useState } from 'react';
import type { ExemptionTargetType } from '@/core/billing/exemption-policy.types';
import { fetchTargetExemptions, type TargetExemptionsResponse } from './exemptions.api';
import { ExemptionDrawerBody } from './exemption-drawer-body';

interface ExemptionDetailsDrawerProps {
  open: boolean;
  targetType: ExemptionTargetType;
  targetId: string;
  targetName: string;
  targetSubtitle?: string | null;
  onClose: () => void;
  onManage?: () => void;
}

export function ExemptionDetailsDrawer({
  open, targetType, targetId, targetName, targetSubtitle, onClose, onManage,
}: ExemptionDetailsDrawerProps) {
  const [data, setData] = useState<TargetExemptionsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'politica' | 'familia'>('politica');

  useEffect(() => {
    if (!open) return;
    setActiveTab('politica'); setLoading(true); setError(null);
    void fetchTargetExemptions(targetType, targetId)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro ao carregar política'))
      .finally(() => setLoading(false));
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, targetType, targetId, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Fechar painel de isenção" onClick={onClose} className="fixed inset-0 bg-black/50 cursor-default" />
      <aside
        role="dialog" aria-modal="true" aria-label={`Política de isenção de ${targetName}`}
        className="relative z-10 w-full max-w-lg bg-telemetry-base border-l border-telemetry-border/20 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-telemetry-border/20 pb-4">
          <div className="space-y-1 min-w-0">
            <h3 className="text-base font-bold text-telemetry-text-primary truncate">{targetName}</h3>
            {targetSubtitle && <p className="text-xs text-telemetry-text-muted truncate">{targetSubtitle}</p>}
            {onManage && (
              <button type="button" onClick={onManage} className="mt-2 px-3 py-1 rounded-lg border border-telemetry-blue/40 text-xs font-semibold text-telemetry-blue hover:bg-telemetry-blue/10">
                Gerenciar Política
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="px-2.5 py-1 rounded-lg text-sm text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated">✕</button>
        </div>
        <ExemptionDrawerBody
          targetType={targetType}
          loading={loading}
          error={error}
          data={data}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </aside>
    </div>
  );
}
