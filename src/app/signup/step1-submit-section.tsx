'use client';

import { Button } from '@/components/ui/button';

interface Step1SubmitSectionProps {
  onNext: () => void;
  submitting: boolean;
}

export function Step1SubmitSection({ onNext, submitting }: Step1SubmitSectionProps) {
  return (
    <div className="flex justify-end">
      <Button type="button" onClick={onNext} disabled={submitting}>
        Avançar para Responsável
      </Button>
    </div>
  );
}
