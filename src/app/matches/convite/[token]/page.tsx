'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InviteCard, type InvitePreviewData } from './InviteCard';
import { InviteErrorView } from './invite-error-view';
import type { InviteErrorCode } from './invite-error-states';
import { fetchSpectatorInvitePreview, redeemSpectatorInvite } from './spectate-invite.api';

export default function SpectatorInviteRedeemPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [errorCode, setErrorCode] = useState<InviteErrorCode | null>(null);
  const [preview, setPreview] = useState<InvitePreviewData | null>(null);

  useEffect(() => {
    async function fetchPreview() {
      try {
        const result = await fetchSpectatorInvitePreview(token);
        if (result.ok) setPreview(result.preview);
        else setErrorCode(result.errorCode);
      } catch {
        setErrorCode('INVITE_INVALID');
      } finally { setLoading(false); }
    }
    if (token) void fetchPreview();
  }, [token]);

  async function handleRedeem() {
    setRedeeming(true);
    setErrorCode(null);
    try {
      const result = await redeemSpectatorInvite(token);
      if (result.ok) router.replace(`/matches/acompanhar/${result.matchId}?token=${encodeURIComponent(token)}` as any);
      else setErrorCode(result.errorCode);
    } catch {
      setErrorCode('INVITE_INVALID');
    } finally { setRedeeming(false); }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-telemetry-base">
        <div className="w-7 h-7 border-2 border-telemetry-text-primary border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (errorCode || !preview) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-telemetry-base">
        <InviteErrorView errorCode={errorCode} onRetry={handleRedeem} />
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-telemetry-base">
      <InviteCard preview={preview} redeeming={redeeming} onRedeem={handleRedeem} />
    </main>
  );
}
