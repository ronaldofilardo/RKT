'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  buildFirstSteps, dismissFirstSteps, isChecklistComplete, isFirstStepsDismissed,
  type FirstStepsCounts, type FirstStepsRole,
} from './first-steps.logic';

interface FirstStepsChecklistProps {
  userId?: string | null;
  profileRole: FirstStepsRole;
  counts: FirstStepsCounts;
  onStepAction: (stepId: string) => void;
}

export function FirstStepsChecklist({ userId, profileRole, counts, onStepAction }: FirstStepsChecklistProps) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (!userId) { setDismissed(false); return; }
    setDismissed(isFirstStepsDismissed(userId, profileRole));
  }, [userId, profileRole]);

  const steps = buildFirstSteps(profileRole, counts);
  if (dismissed || isChecklistComplete(steps)) return null;

  const doneCount = steps.filter((s) => s.done).length;

  const handleDismiss = () => {
    if (userId) dismissFirstSteps(userId, profileRole);
    setDismissed(true);
  };

  return (
    <section
      aria-label="Primeiros passos no RKT"
      className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-telemetry-text-primary">
            Primeiros passos ({doneCount} de {steps.length} concluídos)
          </h3>
          <p className="text-xs text-telemetry-text-muted">
            Siga estes passos simples para começar a usar o painel.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/help"
            className="min-h-[36px] inline-flex items-center px-3 py-1 rounded-lg border border-telemetry-border/20 text-xs font-medium text-telemetry-blue-light hover:bg-telemetry-elevated/40"
          >
            Academy
          </Link>
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[36px] px-3 py-1 rounded-lg border border-telemetry-border/20 text-xs font-medium text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated/40"
          >
            Ocultar guia
          </button>
        </div>
      </div>

      <ul className="space-y-2">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-telemetry-border/15 bg-telemetry-base/60 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className={`text-sm font-medium ${step.done ? 'line-through text-telemetry-text-muted' : 'text-telemetry-text-primary'}`}>
                {step.done ? '✓ ' : '○ '}{step.label}
              </p>
              <p className="text-xs text-telemetry-text-muted">{step.hint}</p>
            </div>
            {!step.done && (
              <button
                type="button"
                onClick={() => onStepAction(step.id)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-telemetry-blue text-white text-xs font-semibold hover:bg-telemetry-blue/90 shrink-0"
              >
                {step.actionLabel}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
