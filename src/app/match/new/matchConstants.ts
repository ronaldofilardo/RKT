export const TENNIS_FORMATS = [
  { value: 'BEST_OF_3', label: 'Melhor de 3 sets com vantagem', hint: 'Set tie break em todos os sets (7 pts em 6/6). 3º set jogado normal (sem tie break, com vantagem).' },
  { value: 'BEST_OF_3_MATCH_TB', label: 'Melhor de 3 sets com vantagem e Match Tie break (MT)', hint: 'Set tie break nos 2 primeiros sets (7 pts em 6/6). Match Tie break (10 pts) no lugar do 3º set.' },
  { value: 'BEST_OF_5', label: 'Melhor de 5 sets (Grand Slam)', hint: 'Set tie break nos 4 primeiros sets (7 pts em 6/6). 5º set com Match tie break em 6/6 (10 pts).' },
  { value: 'BEST_OF_3_NO_AD', label: 'Melhor de 3 sets "no ad"', hint: 'Sets curtos sem vantagem. Tie break em 6/6 (7 pts).' },
  { value: 'SHORT_SET_2V2_NO_AD', label: 'Melhor de 3 sets "no ad" e placar inicia em 2/2 e MT', hint: 'Sets 1 e 2 começam em 2/2 e vão até 6 games (tie break de 7 pts em 6/6). Match Tie break (10 pts) no lugar do 3º set. Sem vantagem.' },
  { value: 'SINGLE_SET', label: 'Set único com vantagem', hint: 'Partida de 1 set até 6 games com vantagem e tie break de 7 pts em 6/6.' },
  { value: 'SINGLE_SET_NO_AD', label: 'Set único "no ad"', hint: 'Partida de 1 set até 6 games sem vantagem (ponto decisivo em 40/40) e tie break de 7 pts em 6/6.' },
  { value: 'PRO_SET_8', label: 'Set profissional até 8 games com vantagem', hint: '7/7 vai a 9 games. Set tie break em 9/9 (7 pts). Partida de set único.' },
  { value: 'MATCH_TB_10', label: 'Match Tie break', hint: 'Match tie break único. Vence quem chegar em 10 pontos primeiro (com 2 pts de vantagem em 9/9, 10/10...).' },
];

export const COURT_TYPES = [
  { value: 'CLAY', label: 'Saibro', color: 'rgb(var(--telemetry-court-clay, 196 98 58))', icon: '🟤', note: 'Roland Garros' },
  { value: 'HARD', label: 'Dura', color: 'rgb(var(--telemetry-court-hard, 30 77 123))', icon: '🔵', note: 'US Open' },
  { value: 'GRASS', label: 'Grama', color: 'rgb(var(--telemetry-court-grass, 45 138 62))', icon: '🟢', note: 'Wimbledon' },
];

export const SPORT_TYPES = [
  { value: 'TENNIS', label: 'Tênis' },
  { value: 'BADMINTON', label: 'Badminton' },
  { value: 'TABLE_TENNIS', label: 'Tênis de Mesa' },
  { value: 'VOLLEYBALL', label: 'Vôlei' },
];


export const ROUND_OPTIONS = [
  { value: 'round robin', label: 'Round Robin' },
  { value: '1a rodada', label: '1a Rodada' },
  { value: 'oitavas', label: 'Oitavas' },
  { value: 'quartas', label: 'Quartas' },
  { value: 'semifinal', label: 'Semifinal' },
  { value: 'final', label: 'Final' },
];
