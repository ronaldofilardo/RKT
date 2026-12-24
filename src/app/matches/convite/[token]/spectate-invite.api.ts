import type { InvitePreviewData } from './InviteCard';
import { ERROR_STATES, type InviteErrorCode } from './invite-error-states';

export async function fetchSpectatorInvitePreview(
  token: string,
): Promise<{ ok: true; preview: InvitePreviewData } | { ok: false; errorCode: InviteErrorCode }> {
  const res = await fetch(`/api/spectate/invite/${encodeURIComponent(token)}`);
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.ok) return { ok: true, preview: data as InvitePreviewData };
  if (data?.error && data.error in ERROR_STATES) return { ok: false, errorCode: data.error as InviteErrorCode };
  return { ok: false, errorCode: 'INVITE_INVALID' };
}

export async function redeemSpectatorInvite(
  token: string,
): Promise<{ ok: true; matchId: string } | { ok: false; errorCode: InviteErrorCode }> {
  const res = await fetch('/api/spectate/redeem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.matchId) return { ok: true, matchId: String(data.matchId) };
  if (data?.error === 'SPECTATOR_LIMIT') return { ok: false, errorCode: 'SPECTATOR_LIMIT' };
  if (data?.error && data.error in ERROR_STATES) return { ok: false, errorCode: data.error as InviteErrorCode };
  return { ok: false, errorCode: 'INVITE_INVALID' };
}
