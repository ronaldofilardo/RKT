'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function HistoricoError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="HISTORICO" title="Não foi possível carregar o histórico" />;
}
