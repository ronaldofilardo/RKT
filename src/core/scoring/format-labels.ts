const FORMAT_LABELS: Record<string, string> = {
  BEST_OF_3: 'Melhor de 3 sets com vantagem',
  BEST_OF_3_MATCH_TB: 'Melhor de 3 sets com vantagem e Match Tie break (MT)',
  BEST_OF_5: 'Melhor de 5 sets (Grand Slam)',
  BEST_OF_3_NO_AD: 'Melhor de 3 sets "no ad"',
  SHORT_SET_2V2_NO_AD: 'Melhor de 3 sets "no ad" e placar inicia em 2/2 e MT',
  SINGLE_SET: 'Set único com vantagem',
  SINGLE_SET_NO_AD: 'Set único "no ad"',
  PRO_SET_8: 'Set profissional até 8 games com vantagem',
  MATCH_TB_10: 'Match Tie break',
};

export const FORMAT_SHORT_LABELS: Record<string, string> = {
  BEST_OF_3: 'M3',
  BEST_OF_3_MATCH_TB: 'M3 + MT',
  BEST_OF_5: 'M5',
  BEST_OF_3_NO_AD: 'M3 No-Ad',
  SHORT_SET_2V2_NO_AD: 'M3 2/2 No-Ad + MT',
  SINGLE_SET: '1 Set',
  SINGLE_SET_NO_AD: '1 Set No-Ad',
  PRO_SET_8: 'Pro 8',
  MATCH_TB_10: 'MT 10',
};

export function getFormatLabel(format: string): string {
  return FORMAT_LABELS[format] || format;
}

export function getFormatShortLabel(format: string): string {
  return FORMAT_SHORT_LABELS[format] ?? getFormatLabel(format);
}