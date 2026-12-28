'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function SpectateError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="SPECTATE" title="Não foi possível carregar a transmissão" />;
}
