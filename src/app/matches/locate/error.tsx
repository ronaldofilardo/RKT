'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function LocateError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="MATCHES_LOCATE" title="Não foi possível carregar a busca de partidas" />;
}
