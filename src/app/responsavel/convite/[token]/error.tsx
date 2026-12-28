'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function GuardianInviteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="GUARDIAN_INVITE" title="Não foi possível carregar o convite" />;
}
