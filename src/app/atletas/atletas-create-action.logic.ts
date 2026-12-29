import { playersClient } from '@/services/playersClient';
import type { EditAthleteSavePayload } from './edit-athlete-modal.types';

export async function createAthleteFromAtletasPage(params: {
  payload: EditAthleteSavePayload;
  activeArea: string | null;
  activeContextId: string | null;
  isParticular: boolean;
}): Promise<void> {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('access_token') : null;
  const isCoachOrGestor = params.activeArea === 'TREINADOR_CLUBE' || params.activeArea === 'TREINADOR_AVULSO' || params.activeArea === 'GESTOR';

  await playersClient.create(
    {
      ...params.payload,
      myClub: isCoachOrGestor,
      isAvulso: !isCoachOrGestor && !params.payload.birthDate,
      ctId: isCoachOrGestor && !params.isParticular ? (params.activeContextId || undefined) : undefined,
    },
    token,
  );
}
