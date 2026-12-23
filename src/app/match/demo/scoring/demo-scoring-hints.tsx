'use client';

import { DEMO_MODAL_HINTS } from './demo-scoring-modal-hints';

const DEMO_HINTS: Array<{ match: string; text: string }> = [
  { match: 'ACE', text: 'Ace: ponto direto no saque, sem devolução do adversário.' },
  { match: 'OUT', text: 'Out: saque fora (no 2º saque vira dupla falta).' },
  { match: 'NET', text: 'Net: saque na rede (no 2º saque vira dupla falta).' },
  { match: 'WINNER', text: 'Winner: bola vencedora sem erro do adversário.' },
  { match: 'ERRO FORÇADO', text: 'Erro forçado: o adversário errou por pressão da jogada.' },
  { match: 'ERRO NÃO FORÇADO', text: 'Erro não forçado: erro sem pressão direta.' },
  { match: 'Devolvendo', text: 'Onde o vencedor estava ao definir o ponto: devolvendo o saque.' },
  { match: 'Fundo', text: 'Vencedor estava no fundo de quadra.' },
  { match: 'Voleando', text: 'Vencedor definiu o ponto na rede.' },
  { match: 'Passando', text: 'Vencedor passou o adversário que estava na rede.' },
  ...DEMO_MODAL_HINTS,
];

export interface DemoBubbleHint {
  text: string;
  top: number;
  left: number;
}

export function resolveDemoBubbleHint(
  target: EventTarget | null,
  container: HTMLElement | null,
): DemoBubbleHint | null {
  if (!(target instanceof HTMLElement) || !container) return null;
  if (target.closest('[data-tour="scoring-footer"]')) return null;
  const el = target.closest('button, [aria-label]') as HTMLElement | null;
  if (!el) return null;
  const raw = `${el.getAttribute('aria-label') ?? ''} ${el.textContent ?? ''}`.trim();
  const found = DEMO_HINTS.find((item) => raw.toLowerCase().includes(item.match.toLowerCase()));
  if (!found) return null;
  const rect = el.getBoundingClientRect();
  const host = container.getBoundingClientRect();
  const centerX = rect.left - host.left + rect.width / 2;
  const clampedX = Math.max(96, Math.min(centerX, host.width - 96));
  const top = Math.max(8, rect.top - host.top - 8);
  return { text: found.text, top, left: clampedX };
}

export function DemoHintBubble({ hint }: { hint: DemoBubbleHint | null }) {
  if (!hint) return null;
  return (
    <div
      role="tooltip"
      style={{ top: hint.top, left: hint.left }}
      className="pointer-events-none absolute z-[2200] -translate-x-1/2 -translate-y-full max-w-[230px] rounded-md border border-telemetry-border/25 bg-telemetry-card px-2.5 py-1.5 text-center text-[11px] font-medium leading-snug text-telemetry-text-primary shadow-xl"
    >
      {hint.text}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-telemetry-card"
      />
    </div>
  );
}
