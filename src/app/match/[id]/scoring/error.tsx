'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function ScoringError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="SCORING" title="Erro ao carregar a anotação da partida" />;
}
