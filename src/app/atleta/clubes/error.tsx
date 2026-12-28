'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function AtletaClubesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="ATLETA_CLUBES" title="Não foi possível carregar seus clubes" />;
}
