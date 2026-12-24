'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function SuporteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="SUPORTE" title="Erro ao carregar o painel de suporte" />;
}
