'use client';

import { useCallback } from 'react';
import type { GestorFormStep2 } from './gestor-onboarding-logic';

interface Step2CheckboxProps {
  step2: GestorFormStep2;
  onToggleSame: () => void;
}

export function Step2Checkbox({ step2, onToggleSame }: Step2CheckboxProps) {
  const handleToggle = useCallback(() => {
    onToggleSame();
  }, [onToggleSame]);

  return (
    <div className="flex items-start gap-2">
      <input
        id="gestor-same-as-legal-rep"
        type="checkbox"
        checked={step2.sameAsLegalRep}
        onChange={handleToggle}
        className="mt-0.5 w-4 h-4 cursor-pointer appearance-none border-2 border-telemetry-border/40 rounded bg-telemetry-elevated checked:bg-telemetry-blue checked:border-telemetry-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:ring-offset-1 focus-visible:ring-offset-telemetry-base transition-colors"
      />
      <label htmlFor="gestor-same-as-legal-rep" className="text-sm font-medium text-telemetry-text-primary cursor-pointer">
        O responsável pelo sistema é o mesmo representante legal da PJ
      </label>
    </div>
  );
}
