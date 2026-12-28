'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function DemoScoringError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="DEMO_SCORING" title="Não foi possível carregar a demonstração" />;
}
