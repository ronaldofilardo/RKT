import dynamic from 'next/dynamic';
import { clubMatchToDashboardPayload } from './gestor-match-actions.logic';
import type { GestorDashboardModalsProps } from './gestor-dashboard-modals.types';
import { useGestorDeleteMatch } from './use-gestor-delete-match';
import { useGestorFinishMatch } from './use-gestor-finish-match';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import { playersClient } from '@/services/playersClient';
import { useToast } from '@/components/Toast';

const CadastrarMembroModal = dynamic(() => import('./cadastrar-membro-modal').then((m) => m.CadastrarMembroModal));
const EditAthleteModal = dynamic(() => import('@/app/atletas/EditAthleteModal').then((m) => m.EditAthleteModal));
const IndicarAnotadorModal = dynamic(() => import('./indicar-anotador-modal').then((m) => m.IndicarAnotadorModal));
const EditMatchInfoModal = dynamic(() => import('@/components/dashboard/EditMatchInfoModal').then((m) => m.EditMatchInfoModal));
const ConfirmDeleteMatchDialog = dynamic(() => import('@/app/dashboard/components/ConfirmDeleteMatchDialog').then((m) => m.ConfirmDeleteMatchDialog));

export type { GestorDashboardModalsProps };

export function GestorDashboardModals({
  cadastroOpen, setCadastroOpen, cadastroType,
  newAthleteOpen, setNewAthleteOpen, gestorCtId,
  matchToAssign, setMatchToAssign, matchToEdit, setMatchToEdit,
  matchToFinish, setMatchToFinish, matchToDelete, setMatchToDelete,
  coaches, fetchCoachesData, fetchAthletesData, fetchMatchesData,
  onRemoveMatch,
}: GestorDashboardModalsProps) {
  const { toast } = useToast();
  const del = useGestorDeleteMatch({ matchToDelete, setMatchToDelete, fetchMatchesData, onRemoveMatch, toast });
  const fin = useGestorFinishMatch({ matchToFinish, setMatchToFinish, fetchMatchesData, toast });

  return (
    <>
      {cadastroOpen && (
        <CadastrarMembroModal
          open={cadastroOpen}
          onOpenChange={setCadastroOpen}
          initialType={cadastroType}
          fixedType={cadastroType}
          onSave={(result) => {
            fetchCoachesData();
            fetchAthletesData();
            if (result.quotaWarning?.exceeded) {
              toast({ type: 'warning', message: result.quotaWarning.message });
            }
          }}
        />
      )}
      {newAthleteOpen && (
        <EditAthleteModal
          isOpen={newAthleteOpen} athlete={null} showCpf={true} onClose={() => setNewAthleteOpen(false)}
          onSave={async (payload) => {
            const token = typeof window !== 'undefined' ? sessionStorage.getItem('access_token') : null;
            await playersClient.create({ ...payload, myClub: true, ctId: gestorCtId }, token);
            setNewAthleteOpen(false);
            await fetchAthletesData();
          }}
        />
      )}
      {matchToAssign && (
        <IndicarAnotadorModal open={Boolean(matchToAssign)} onOpenChange={(op) => !op && setMatchToAssign(null)} match={matchToAssign} coaches={coaches} onSuccess={fetchMatchesData} />
      )}
      {matchToEdit && (
        <EditMatchInfoModal
          match={clubMatchToDashboardPayload(matchToEdit)}
          onClose={() => setMatchToEdit(null)}
          onSuccess={() => { setMatchToEdit(null); fetchMatchesData(); }}
        />
      )}
      <ConfirmAlertDialog
        open={Boolean(matchToFinish)}
        title="Finalizar partida?"
        description="Marcar esta partida como finalizada encerrará imediatamente todos os anotadores indicados em andamento, preservando o placar registrado até o momento."
        confirmLabel="Finalizar partida"
        loading={fin.finishing}
        loadingLabel="Finalizando..."
        onConfirm={fin.confirmFinish}
        onCancel={fin.cancelFinish}
      />
      {matchToDelete && (
        <ConfirmDeleteMatchDialog
          title={del.isFinished ? 'Arquivar partida encerrada?' : undefined}
          description={del.isFinished ? 'A partida será removida das listagens e relatórios do clube (exclusão lógica auditável).' : undefined}
          confirmLabel={del.isFinished ? 'Arquivar partida' : undefined}
          loading={del.deleting}
          error={del.deleteError}
          onCancel={del.cancelDelete}
          onConfirm={del.confirmDelete}
        />
      )}
    </>
  );
}
