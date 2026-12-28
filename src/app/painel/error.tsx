'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function PainelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="PAINEL" title="Não foi possível carregar o painel" />;
}
