'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function TermosError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="TERMOS" title="Não foi possível carregar os termos" />;
}
