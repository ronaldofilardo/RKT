'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function RelatoriosError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="RELATORIOS" title="Não foi possível carregar os relatórios" />;
}
