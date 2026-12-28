'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function AguardandoResponsavelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="AGUARDANDO_RESPONSAVEL" title="Não foi possível carregar esta página" />;
}
