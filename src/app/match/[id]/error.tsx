'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function MatchDetailError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="MATCH_DETAIL" title="Não foi possível carregar a partida" />;
}
