'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function ForgotError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="FORGOT" title="Não foi possível carregar a recuperação de senha" />;
}
