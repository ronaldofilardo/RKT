'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function PartidasAoVivoError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="PARTIDAS_AO_VIVO" title="Não foi possível carregar as partidas ao vivo" />;
}
