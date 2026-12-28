'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function TreinadorSolicitacoesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="TREINADOR_SOLICITACOES" title="Não foi possível carregar as solicitações" />;
}
