'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function ResponsavelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="RESPONSAVEL" title="Erro ao carregar o painel do responsável" />;
}
