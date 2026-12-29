import type { SuporteTab } from './types';

export const VALID_SUPORTE_TABS: readonly SuporteTab[] = [
  'clubes',
  'avulsos',
  'financeiro',
  'encerramentos',
  'senhas',
];

const TAB_ALIASES: Record<string, SuporteTab> = {
  gestores: 'clubes',
  'contas-pf': 'avulsos',
  externos: 'avulsos',
};

export function readSuporteTabFromUrl(): SuporteTab | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tab') ?? params.get('module');
  if (!raw) return null;
  const mapped = (TAB_ALIASES[raw] ?? raw) as SuporteTab;
  return VALID_SUPORTE_TABS.includes(mapped) ? mapped : null;
}
