'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function PrivacidadeError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="PRIVACIDADE" title="Não foi possível carregar a política de privacidade" />;
}
