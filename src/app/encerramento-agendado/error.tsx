'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function EncerramentoAgendadoError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="ENCERRAMENTO_AGENDADO" title="Não foi possível carregar esta página" />;
}
