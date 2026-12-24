import type { AthleteLinkModalState } from './athletes-link-modal.types';

export async function fetchAthleteLinkModalData(
  playerId: string,
  name: string,
  mode: 'LINK' | 'ECA',
  isConsented?: boolean,
): Promise<AthleteLinkModalState> {
  if (mode === 'ECA' && isConsented === false) {
    const res = await fetch(`/api/gestor/athletes/${playerId}/guardian-invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erro ao reenviar convite ECA');
    return {
      open: true,
      name,
      token: '',
      playerId,
      expiresAt: data.expiresAt,
      isMinor: true,
      isConsented: false,
      mode: 'ECA',
      guardianNoticeToken: data.guardianNoticeToken,
      guardianName: data.guardianName,
    };
  }

  const res = await fetch(`/api/gestor/athletes/${playerId}/regenerate-link`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erro ao gerar link');
  return {
    open: true,
    name,
    token: data.token,
    playerId,
    expiresAt: data.expiresAt,
    isMinor: data.isMinor,
    isConsented: data.isConsented,
    athleteActive: data.athleteActive,
    guardianActive: data.guardianActive,
    mode,
    guardianNoticeToken: data.guardianNoticeToken,
    guardianName: data.guardianName,
  };
}
