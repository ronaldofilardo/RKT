'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function SignupError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="SIGNUP" title="Não foi possível carregar o cadastro" />;
}
