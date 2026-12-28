'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function MatchNewError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="MATCH_NEW" title="Não foi possível carregar a criação de partida" />;
}
