'use client';

import type { PlanDefinition } from '@/types/billing';
import { GUARDIAN_BILLING_PLANS } from '@/core/billing/billing-plans-guardian';

export type GuardianAccessMode = 'BASIC' | 'RESPONSAVEL_PRO' | 'FAMILY';

interface GuardianModeCardsProps {
  value: GuardianAccessMode | 'SPECTATOR';
  onChange: (mode: GuardianAccessMode) => void;
  plans?: PlanDefinition[];
  name?: string;
}

const formatPrice = (price: number) => `R$ ${price.toFixed(2).replace('.', ',')}/mês`;

export function GuardianModeCards({
  value,
  onChange,
  plans = GUARDIAN_BILLING_PLANS,
  name = 'accessMode',
}: GuardianModeCardsProps) {
  const proPlan = plans.find((p) => p.id === 'RESPONSAVEL_PRO') ?? GUARDIAN_BILLING_PLANS[0];
  const familyPlan = plans.find((p) => p.id === 'FAMILY') ?? GUARDIAN_BILLING_PLANS[1];
  const familyQuota = familyPlan.quotaAthletes ?? 3;

  const cards: Array<{ value: GuardianAccessMode; emoji: string; title: string; price: string; description: string }> = [
    {
      value: 'BASIC',
      emoji: '🛡️',
      title: 'Conta Básica',
      price: 'Gratuita',
      description: 'Supervisão ECA, consentimentos, acompanhamento ao vivo e histórico de partidas (sem criar/anotar).',
    },
    {
      value: 'RESPONSAVEL_PRO',
      emoji: '🎾',
      title: proPlan.name,
      price: formatPrice(proPlan.monthlyPrice),
      description: '3 partidas grátis, depois cria e anota partidas ilimitadas para acompanhar a evolução dos filhos.',
    },
    {
      value: 'FAMILY',
      emoji: '👨‍👩‍👧‍👦',
      title: familyPlan.name,
      price: formatPrice(familyPlan.monthlyPrice),
      description: `3 partidas grátis, depois cria/anota ilimitado + Atleta Pro para até ${familyQuota} dependentes independentes após assinatura ativa.`,
    },
  ];

  const normalizedValue = value === 'SPECTATOR' ? 'RESPONSAVEL_PRO' : value;

  return (
    <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" aria-label="Modo de acesso do responsável">
      <legend className="sr-only">Escolha seu modo de acesso ou plano</legend>
      {cards.map((card) => {
        const selected = normalizedValue === card.value;
        return (
          <label
            key={card.value}
            htmlFor={`${name}-${card.value}`}
            className={`p-3 rounded-xl border cursor-pointer text-left transition-all ${
              selected
                ? 'border-telemetry-blue bg-telemetry-blue/15 ring-1 ring-telemetry-blue text-telemetry-text-primary'
                : 'border-telemetry-border/30 bg-telemetry-elevated/30 hover:bg-telemetry-elevated/60 text-telemetry-text-primary'
            }`}
          >
            <input
              id={`${name}-${card.value}`}
              type="radio"
              name={name}
              value={card.value}
              checked={selected}
              onChange={() => onChange(card.value)}
              className="sr-only"
            />
            <span className="text-xs font-bold block text-telemetry-text-primary">
              {card.emoji} {card.title}
            </span>
            <span className="text-[11px] font-semibold text-telemetry-blue block mt-0.5">{card.price}</span>
            <span className="text-[11px] text-telemetry-text-muted block mt-1 leading-relaxed">{card.description}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
