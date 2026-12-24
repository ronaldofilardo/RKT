import type { PlanDefinition } from '@/types/billing';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatQuota(label: string, value: number | null): string {
  return value === null ? `${label}: ilimitado` : `${label}: ${value}`;
}

export function PlanCard({ plan }: { plan: PlanDefinition }) {
  const quotas = [
    formatQuota('Atletas', plan.quotaAthletes),
    ...(plan.quotaCoaches !== null ? [formatQuota('Treinadores', plan.quotaCoaches)] : []),
    ...(plan.quotaMatches !== null ? [formatQuota('Partidas', plan.quotaMatches)] : []),
  ];

  const hasExtras = Boolean(
    (plan.extraAthletePrice && plan.extraAthletePrice > 0) ||
    (plan.extraCoachPrice && plan.extraCoachPrice > 0),
  );
  const hasPool = Boolean(plan.poolMinGames || plan.poolMinAthletes);

  return (
    <article className="flex flex-col rounded-xl border border-telemetry-border/20 bg-telemetry-card p-4 space-y-3">
      <div>
        <h3 className="text-base font-bold text-telemetry-text-primary">{plan.name}</h3>
        {plan.tooltip && (
          <p className="mt-1 text-xs text-telemetry-text-muted">{plan.tooltip}</p>
        )}
      </div>

      <div className="rounded-lg bg-telemetry-elevated/60 p-3 text-sm">
        <p className="font-semibold text-telemetry-volt">
          {formatCurrency(plan.monthlyPrice)}
          <span className="text-xs font-normal text-telemetry-text-muted"> / mês</span>
        </p>
        <p className="text-xs text-telemetry-text-muted">
          Anual: {formatCurrency(plan.yearlyPrice)}
        </p>
      </div>

      <div className="space-y-1 text-xs text-telemetry-text-secondary">
        <p className="font-semibold text-telemetry-text-primary">Franquias</p>
        <ul className="space-y-0.5">
          {quotas.map((q) => (
            <li key={q}>• {q}</li>
          ))}
        </ul>
      </div>

      {hasExtras && (
        <div className="space-y-0.5 text-xs text-telemetry-text-muted">
          {plan.extraAthletePrice ? (
            <p>Atleta extra: {formatCurrency(plan.extraAthletePrice)}</p>
          ) : null}
          {plan.extraCoachPrice ? (
            <p>Treinador extra: {formatCurrency(plan.extraCoachPrice)}</p>
          ) : null}
        </div>
      )}

      {hasPool && (
        <p className="text-xs text-telemetry-text-muted">
          Pool de estatísticas: mín. {plan.poolMinGames ?? 10} jogos / {plan.poolMinAthletes ?? 10} atletas
        </p>
      )}

      {plan.features.length > 0 && (
        <ul className="space-y-1 border-t border-telemetry-border/10 pt-2 text-xs">
          {plan.features.map((feat) => (
            <li
              key={feat.title}
              className={feat.included ? 'text-telemetry-text-secondary' : 'text-telemetry-text-muted line-through opacity-70'}
            >
              {feat.included ? '✓' : '—'} {feat.title}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
