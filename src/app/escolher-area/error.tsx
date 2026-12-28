'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function EscolherAreaError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="ESCOLHER_AREA" title="Não foi possível carregar a seleção de área" />;
}
