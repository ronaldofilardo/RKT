import { buildAvailableCts, loadAvailableCts, type CtOption } from './match-new-ct-logic';
import { fetchAuthMe } from '@/lib/auth-me-client';

type BooleanSetter = (value: boolean) => void;
type ListSetter = (value: string[]) => void;
type CtIdSetter = (value: string | ((prev: string) => string)) => void;
type CtsSetter = (value: CtOption[]) => void;

interface ActiveContextSetters {
  setIsParticular: BooleanSetter;
  setIsParticularCoach?: BooleanSetter;
  setFollowedPlayerIds: ListSetter;
  setCtId: CtIdSetter;
  setAvailableCts: CtsSetter;
}

/**
 * Carrega o contexto ativo (particular/CT/família) e as CTs disponíveis.
 */
export async function loadActiveContext(setters: ActiveContextSetters): Promise<void> {
  if (typeof fetch !== 'function') return;
  const applyCts = async () => {
    const cts = await loadAvailableCts();
    setters.setAvailableCts(cts);
    if (cts.length > 0) setters.setCtId((prev) => prev || cts[0].id);
  };
  try {
    const data = await fetchAuthMe();
    if (!data) {
      await applyCts().catch(() => undefined);
      return;
    }
    const ids = Array.isArray(data?.followedPlayerIds) ? data.followedPlayerIds : [];
    const particularCoach =
      (data?.activeContextId ?? null) === 'PARTICULAR' ||
      data?.activeArea === 'TREINADOR_AVULSO';
    const isGuardianOrFamilyAthlete =
      (data?.activeContextId ?? null) === 'RESPONSAVEL' ||
      data?.activeArea === 'RESPONSAVEL' ||
      (data?.activeArea === 'ATLETA' && ids.length > 0);
    const particular = particularCoach || isGuardianOrFamilyAthlete;

    setters.setIsParticular(particular);
    setters.setIsParticularCoach?.(particularCoach);
    setters.setFollowedPlayerIds(ids);

    const cts = buildAvailableCts(data);
    setters.setAvailableCts(cts);
    if (particular) setters.setCtId('');
    else if (cts.length > 0) setters.setCtId((prev) => prev || cts[0].id);
  } catch {
    await applyCts().catch(() => undefined);
  }
}
