'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function PartidasAnotadasError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="PARTIDAS_ANOTADAS" title="Não foi possível carregar as partidas anotadas" />;
}
