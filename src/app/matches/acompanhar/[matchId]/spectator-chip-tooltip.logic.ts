const CHIP_TOOLTIP_MAP: Record<string, string> = {
  A: 'Ace',
  W: 'Winner',
  DF: 'Dupla falta',
  EF: 'Erro forçado',
  ENF: 'Erro não forçado',
  DEV: 'Devolução de saque',
  FQ: 'Fundo de quadra',
  Pass: 'Passada',
  Rede: 'Jogo na rede',
  Sq: 'Saque',
  FH: 'Forehand',
  BH: 'Backhand',
  VFH: 'Voleio de forehand',
  VBH: 'Voleio de backhand',
  Sm: 'Smash',
  SW: 'Swing volley',
  SV: 'Swing volley',
  'Ap FH': 'Approach de forehand',
  'Ap BH': 'Approach de backhand',
  Top: 'Topspin',
  Sl: 'Slice',
  Sli: 'Slice',
  Flat: 'Golpe chapado (flat)',
  X: 'Cruzada',
  Parl: 'Paralela',
  Ce: 'Centro',
  'In Out': 'Inside-out',
  'In In': 'Inside-in',
  Ab: 'Aberto',
  Fe: 'Fechado',
  Lob: 'Lob',
  Drop: 'Drop shot',
  'bate-pronto': 'Bate-pronto',
  out: 'Bola fora',
  net: 'Bola na rede',
  'até 4': 'Rally curto (até 4 trocas)',
  '1-4': 'Rally curto (1 a 4 trocas)',
  '5-8': 'Rally médio (5 a 8 trocas)',
  '+9': 'Rally longo (9 ou mais trocas)',
  '>9': 'Rally longo (mais de 9 trocas)',
};

/** Resolve o significado legível de uma sigla exibida nos chips ou na fita do espectador. */
export function getSpectatorChipTooltip(raw: string): string {
  const text = raw.trim();
  if (!text) return '';
  const direct = CHIP_TOOLTIP_MAP[text];
  if (direct) return direct;
  if (/^1[ºo]\.?\s*ACE/i.test(text)) return 'Ace no 1º saque';
  if (/^2[ºo]\.?\s*ACE/i.test(text)) return 'Ace no 2º saque';
  if (/^DF\s*:/i.test(text)) return 'Dupla falta (1º e 2º saque)';
  return '';
}
