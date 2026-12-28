'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function PartidasPublicasError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="PARTIDAS_PUBLICAS" title="Não foi possível carregar as partidas públicas" />;
}
