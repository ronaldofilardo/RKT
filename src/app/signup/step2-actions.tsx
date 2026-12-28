'use client';

import { Button } from '@/components/ui/button';

interface Step2ActionsProps {
  onBack: () => void;
  submitting: boolean;
}

export function Step2Actions({ onBack, submitting }: Step2ActionsProps) {
  return (
    <div className="flex justify-between items-center gap-3">
      <Button type="button" variant="ghost" onClick={onBack}>
        ← Voltar
      </Button>
      <Button type="submit" disabled={submitting} isLoading={submitting}>
        {submitting ? 'Cadastrando...' : 'Concluir Cadastro do Clube'}
      </Button>
    </div>
  );
}
