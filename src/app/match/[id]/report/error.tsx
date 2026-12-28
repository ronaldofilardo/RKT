'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function MatchReportError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="MATCH_REPORT" title="Não foi possível carregar o relatório" />;
}
