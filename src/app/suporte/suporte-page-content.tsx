'use client';
import { useState, useEffect } from 'react';
import type { SuporteTab, CtStatusFilter, SuporteData, TrainingCenter } from './types';
import { SuporteTabNav } from './suporte-tab-nav';
import { SuporteHeader } from './suporte-header';
import { ClubesSection } from './clubes-section';
import { GestoresSection } from './gestores-section';
import { AvulsosSection } from './avulsos-section';
import { FinanceiroSection } from './financeiro-section';
import { EncerramentosSection } from './encerramentos-section';
import { PasswordResetsSection } from './password-resets-section';
import { EditarClubeModal } from './editar-clube-modal';
import { SuporteClosureDialog, type ClosurePendingState } from './suporte-closure-dialog';
import { createSuporteActions, computeSuporteCounts } from './create-suporte-actions';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';

interface SuportePageContentProps {
  data: SuporteData | null;
  loading: boolean;
  error: string | null;
  setError: (msg: string) => void;
  onRetry: () => void;
}

const VALID_TABS: SuporteTab[] = ['clubes', 'gestores', 'avulsos', 'financeiro', 'encerramentos', 'senhas'];

function readTabFromUrl(): SuporteTab | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tab') ?? params.get('module');
  const mapped = (raw === 'externos' ? 'avulsos' : raw) as SuporteTab;
  return VALID_TABS.includes(mapped) ? mapped : null;
}

function SuportePageContent({ data, loading, error, setError, onRetry }: SuportePageContentProps) {
  const [tab, setTab] = useState<SuporteTab>('clubes');
  const [ctFilter, setCtFilter] = useState<CtStatusFilter>('ACTIVE');
  const [editClubOpen, setEditClubOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<TrainingCenter | null>(null);
  const [pendingClosure, setPendingClosure] = useState<ClosurePendingState | null>(null);
  const [closureLoading, setClosureLoading] = useState(false);

  useEffect(() => {
    const initialTab = readTabFromUrl();
    if (initialTab) setTab(initialTab);
  }, []);

  if (loading) return <div className="min-h-dvh flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue"></div></div>;
  if (error) return <div className="min-h-dvh flex items-center justify-center p-4"><div className="bg-telemetry-error/10 border border-telemetry-error/20 text-telemetry-error p-6 rounded-xl max-w-md"><h2 className="font-bold mb-2">Erro</h2><p>{error}</p></div></div>;

  const { clubs, users, memberships, externos } = data!;
  const counts = computeSuporteCounts(data!);
  const closeEditClub = () => { setEditClubOpen(false); setSelectedClub(null); };
  const actions = createSuporteActions({ onRetry, setError, closeEditClub });

  const confirmClosure = async () => {
    if (!pendingClosure) return;
    setClosureLoading(true);
    try { await actions.handleClosureDecision(pendingClosure.ct, pendingClosure.decision); setPendingClosure(null); }
    finally { setClosureLoading(false); }
  };

  return (
    <div className="min-h-dvh bg-telemetry-base">
      <DashboardChrome title="Painel do Suporte" showLogout={false} maxWidthClass="max-w-7xl" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SuporteHeader clubsCount={clubs.length} gestoresCount={counts.gestoresCount} avulsosCount={counts.avulsosCount} externosCount={counts.externosCount} />
        <SuporteTabNav tab={tab} onTabChange={setTab} clubesBadge={counts.pendingClosureCount} senhasBadge={counts.pendingResets.length} />
        <div className="space-y-6">
          {tab === 'clubes' && (
            <ClubesSection
              clubs={clubs} filter={ctFilter} onFilterChange={setCtFilter}
              onSuspend={actions.handleSuspend} onReactivate={actions.handleReactivate}
              onEditClub={(ct) => { setSelectedClub(ct); setEditClubOpen(true); }}
              onConfirmClosure={(ct) => setPendingClosure({ ct, decision: 'CONFIRM' })}
              onRejectClosure={(ct) => setPendingClosure({ ct, decision: 'REJECT' })}
            />
          )}
          {tab === 'gestores' && <GestoresSection memberships={memberships} users={users} clubs={clubs} onEdit={actions.handleEditUser} onRefresh={onRetry} />}
          {tab === 'avulsos' && (
            <AvulsosSection
              athletes={externos?.athletes ?? []} clubs={externos?.clubs ?? []}
              totalAthletes={externos?.totalAthletes ?? 0} totalClubs={externos?.totalClubs ?? 0}
              users={users} memberships={memberships}
            />
          )}
          {tab === 'financeiro' && <FinanceiroSection />}
          {tab === 'encerramentos' && <EncerramentosSection />}
          {tab === 'senhas' && <PasswordResetsSection items={counts.pendingResets} onRefresh={onRetry} />}
        </div>
        {editClubOpen && selectedClub && (
          <EditarClubeModal open={editClubOpen} onOpenChange={setEditClubOpen} ct={selectedClub} onSave={(val) => actions.handleEditClub(selectedClub.id, val)} key={selectedClub.id} />
        )}
        <SuporteClosureDialog pending={pendingClosure} loading={closureLoading} onConfirm={() => void confirmClosure()} onCancel={() => !closureLoading && setPendingClosure(null)} />
      </div>
    </div>
  );
}
export default SuportePageContent;
