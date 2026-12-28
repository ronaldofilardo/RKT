'use client';

import { DEMO_MODAL_HINTS } from './demo-scoring-modal-hints';

const DEMO_HINTS: Array<{ match: string; text: string }> = [
  { match: 'ACE', text: 'Encerra o ponto em 1 toque e alimenta % de Aces e 1º/2º saque. Ative Detalhes para direção/efeito.' },
  { match: 'OUT', text: 'No 1º saque alterna automático para 2º saque; no 2º grava Dupla Falta e ponto ao recebedor.' },
  { match: 'NET', text: 'Mesma lógica do Out: 1º→2º saque; no 2º vira Dupla Falta. Use Detalhes da Falta para direção.' },
  { match: 'WINNER', text: 'Pré-seleciona o tipo antes do modal e alimenta Winners, Radar e Momentum & Score Runs.' },
  { match: 'ERRO FORÇADO', text: 'Atribui o erro ao perdedor sob pressão, separando de ENF nas métricas de agressividade.' },
  { match: 'ERRO NÃO FORÇADO', text: 'Alimenta a taxa de ENF e os alertas táticos de queda de desempenho por set/lado.' },
  { match: 'Devolvendo', text: 'Pré-preenche a Situação no modal de detalhes, pulando etapas na anotação ao vivo.' },
  { match: 'Sacando', text: 'Pré-preenche a Situação como definição no saque no modal de detalhes.' },
  { match: 'Fundo', text: 'Pré-preenche a Situação como fundo de quadra no modal de detalhes.' },
  { match: 'Voleando', text: 'Pré-preenche a Situação como definição na rede no modal de detalhes.' },
  { match: 'Passando', text: 'Pré-preenche a Situação como passada no modal de detalhes.' },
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
  const clampedX = Math.max(120, Math.min(centerX, host.width - 120));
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
