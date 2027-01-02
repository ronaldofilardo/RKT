'use client';

import { useCallback, useState } from 'react';
import { Tabs, type TabItem } from '@/components/ui/tabs';
import { AuditEventsTab } from './audit-events-tab';
import { AuditAccessTab } from './audit-access-tab';
import { AuditTermsTab } from './audit-terms-tab';

type HubTab = 'events' | 'access' | 'terms';

const TABS: ReadonlyArray<TabItem<HubTab>> = [
  { key: 'events', label: 'Trilha Unificada (4.10)' },
  { key: 'access', label: 'Acessos e Sessões (4.2)' },
  { key: 'terms', label: 'Termos e Aceites (4.3)' },
];

const UPCOMING_MODULES = ['Consentimentos (F6)', 'Partidas (F6)', 'Dossiês (F6)', 'Exportação & Cadeia (F7)'];

/** Painel da aba Auditoria em `/admin` (somente leitura para ADMIN e SUPORTE). */
export function AuditHubPanel() {
  const [forbidden, setForbidden] = useState(false);
  const [tab, setTab] = useState<HubTab>('events');
  const handleForbidden = useCallback(() => setForbidden(true), []);

  return (
    <div className="space-y-5 text-telemetry-text-primary">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-telemetry-text-primary">Central de Auditoria e Proteção Jurídica</h2>
          <p className="text-sm text-telemetry-text-muted">Registros imutáveis encadeados por hash SHA-256 (acesso somente leitura).</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {UPCOMING_MODULES.map((m) => (
            <span key={m} className="px-2 py-1 text-xs rounded border border-telemetry-border/20 text-telemetry-text-muted">{m}</span>
          ))}
        </div>
      </div>

      <Tabs items={TABS} activeKey={tab} onChange={setTab} ariaLabel="Módulos de auditoria" />

      {forbidden ? (
        <div className="p-4 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">
          Acesso restrito a perfis de plataforma (ADMIN e SUPORTE).
        </div>
      ) : (
        <>
          {tab === 'events' && <AuditEventsTab onForbidden={handleForbidden} />}
          {tab === 'access' && <AuditAccessTab onForbidden={handleForbidden} />}
          {tab === 'terms' && <AuditTermsTab onForbidden={handleForbidden} />}
        </>
      )}
    </div>
  );
}
