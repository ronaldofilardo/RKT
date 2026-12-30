'use client';

import { useRouter } from 'next/navigation';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { EditAthleteModal } from './EditAthleteModal';
import { AthleteSearchHeader } from './components/AthleteSearchHeader';
import { AthleteListTable } from './components/AthleteListTable';
import { DeleteAthleteModal } from '@/components/athlete/delete-athlete-modal';
import { useAtletasPage } from './hooks/useAtletasPage';
import { useAtletasContext } from './hooks/use-atletas-context';
import { useAthleteLink } from './hooks/use-athlete-link';
import { createAthleteFromAtletasPage } from './atletas-create-action.logic';
import { CoachEcaGuard } from '@/components/coach/coach-eca-guard';
import { RouteSkeleton } from '@/components/ui/route-skeleton';

export default function AtletasPage() {
  const {
    loading, athletes, error, editingAthlete, setEditingAthlete,
    showNewAthleteModal, setShowNewAthleteModal, athleteToDelete, setAthleteToDelete,
    deleting, currentUserId, userRole, saveAthleteChanges, confirmAthleteDeletion, loadAthletes,
  } = useAtletasPage();
  const ctx = useAtletasContext();
  const { linkData, loadingLinkId, linkError, generateLink, closeLinkModal } = useAthleteLink();

  const router = useRouter();
  const isTreinador = userRole === 'TREINADOR';
  const isClubCoach = isTreinador && !ctx.isParticular;
  const headerTitle = ctx.isGuardian
    ? 'Meus Atletas (Dependentes)'
    : ctx.activeArea === 'ATLETA'
      ? 'Meus Atletas Avulsos'
      : isTreinador
        ? ctx.isParticular ? 'Meus Atletas (Particulares)' : ctx.ctName ? `Atletas · ${ctx.ctName}` : 'Atletas'
        : undefined;

  if (loading) return <RouteSkeleton label="Carregando atletas..." />;
  const activeError = error || linkError;

  return (
    <div className="min-h-dvh bg-telemetry-base">
      <AthleteSearchHeader
        title={headerTitle} athleteCount={athletes.length}
        backHref={ctx.isGuardian ? '/responsavel' : undefined}
        newAthleteLabel={ctx.isGuardian ? 'Adicionar dependente' : undefined}
        onNewAthlete={() => (ctx.isGuardian ? router.push('/responsavel') : setShowNewAthleteModal(true))}
        activeContextId={ctx.activeContextId} availableContexts={ctx.availableContexts}
        onContextSwitched={() => { ctx.loadContext(); loadAthletes(); }}
      />

      <main className="max-w-5xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
        {activeError && (
          <div role="alert" className="mb-4 p-4 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert rounded-lg text-sm">
            {activeError}
          </div>
        )}

        <AthleteListTable
          athletes={athletes} currentUserId={currentUserId} userRole={userRole}
          isClubCoach={isClubCoach} isGuardian={ctx.isGuardian}
          onEditAthlete={setEditingAthlete} onDeleteAthlete={setAthleteToDelete}
          onGenerateLink={generateLink} loadingLinkId={loadingLinkId}
        />
      </main>

      <EditAthleteModal athlete={editingAthlete} isOpen={!!editingAthlete} readOnly={isClubCoach || ctx.isGuardian} onClose={() => setEditingAthlete(null)} onSave={saveAthleteChanges} />
      <EditAthleteModal
        isOpen={showNewAthleteModal}
        athlete={null}
        showCpf={ctx.activeArea !== 'ATLETA'}
        isParticularCoach={ctx.isParticular}
        isAvulsoCreate={ctx.activeArea === 'ATLETA'}
        onClose={() => setShowNewAthleteModal(false)}
        onSave={async (payload) => {
          await createAthleteFromAtletasPage({
            payload,
            activeArea: ctx.activeArea,
            activeContextId: ctx.activeContextId,
            isParticular: ctx.isParticular,
          });
          setShowNewAthleteModal(false);
          await loadAthletes();
        }}
      />
      {athleteToDelete && (
        <DeleteAthleteModal
          athleteName={athleteToDelete.name}
          deleting={deleting}
          onCancel={() => setAthleteToDelete(null)}
          onConfirm={confirmAthleteDeletion}
          note="Caso o atleta possua partidas em andamento ou finalizadas, a exclusão será bloqueada para não afetar essas partidas."
        />
      )}
      {linkData && <LinkCopyModal open={Boolean(linkData)} onOpenChange={(open) => { if (!open) closeLinkModal(); }} title="Link de Primeiro Acesso" recipientName={linkData.recipientName} token={linkData.token} expiresAt={linkData.expiresAt} />}
      <CoachEcaGuard isParticular={ctx.isParticular} />
    </div>
  );
}
