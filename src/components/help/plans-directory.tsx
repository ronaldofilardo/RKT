import Link from 'next/link';
import type { BillingTarget, PlanDefinition } from '@/types/billing';
import { PlanCard } from './plan-card';

const TARGET_GROUPS: readonly { key: BillingTarget; title: string; description: string }[] = [
  {
    key: 'ATLETA_INDEPENDENTE',
    title: 'Atleta independente',
    description: 'Para atletas sem vínculo de clube que registram e acompanham seus próprios jogos.',
  },
  {
    key: 'TREINADOR_PARTICULAR',
    title: 'Treinador particular',
    description: 'Para treinadores autônomos gerenciarem carteira de alunos adultos e partidas.',
  },
  {
    key: 'GESTOR_CT',
    title: 'Clubes e Academias',
    description: 'Para gestores administrarem equipes, treinadores, atletas e histórico institucional.',
  },
  {
    key: 'RESPONSAVEL',
    title: 'Responsáveis e Família',
    description: 'Para responsáveis que desejam criar e anotar partidas além da supervisão gratuita.',
  },
];

export function PlansDirectory({ plans }: { plans: readonly PlanDefinition[] }) {
  const byTarget = (target: BillingTarget) => plans.filter((p) => p.target === target);

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-telemetry-border/20 bg-telemetry-elevated/40 p-4 space-y-1">
        <h2 className="text-base font-semibold text-telemetry-text-primary">Planos gratuitos</h2>
        <p className="text-sm text-telemetry-text-secondary">
          • <strong>Espectador:</strong> acompanhamento ao vivo via convite gratuito.
        </p>
        <p className="text-sm text-telemetry-text-secondary">
          • <strong>Responsável (Modo Básico):</strong> supervisão ECA Digital, gestão de autorizações e histórico gratuitos, com teste gratuito de <strong>3 partidas ou 30 dias, o que acontecer primeiro</strong>, para criar, anotar e acompanhar ao vivo (depois, planos <strong>Responsável Pro</strong> ou <strong>Família</strong>).
        </p>
      </section>

      {TARGET_GROUPS.map((group) => {
        const items = byTarget(group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-telemetry-text-primary">{group.title}</h2>
              <p className="text-sm text-telemetry-text-muted">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="rounded-xl border border-telemetry-border/20 bg-telemetry-card p-4 text-xs text-telemetry-text-muted space-y-1">
        <p className="font-semibold text-telemetry-text-primary">
          Degustação, cancelamento, multas e SLA
        </p>
        <p>
          As regras comerciais (período de teste, modo consulta após D+5, multas B2C/B2B e SLA mensal de 99%) são mantidas na{' '}
          <Link href="/help/faq" className="text-telemetry-blue hover:text-telemetry-blue-light underline">
            FAQ de Conta, planos e SLA
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
