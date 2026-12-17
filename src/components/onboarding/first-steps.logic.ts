export type FirstStepsRole = 'GESTOR' | 'COACH' | 'ATHLETE';

export interface FirstStepItem {
  id: string;
  label: string;
  hint: string;
  done: boolean;
  actionLabel: string;
}

export interface FirstStepsCounts {
  coachesCount?: number;
  athletesCount?: number;
  matchesCount?: number;
  isClubAthlete?: boolean;
}

export function firstStepsDismissKey(userId: string, role: FirstStepsRole): string {
  return `rkt_first_steps_dismissed_${role}_${userId}`;
}

export function isFirstStepsDismissed(userId: string, role: FirstStepsRole): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(firstStepsDismissKey(userId, role)) === '1';
  } catch {
    return false;
  }
}

export function dismissFirstSteps(userId: string, role: FirstStepsRole): void {
  try {
    window.localStorage.setItem(firstStepsDismissKey(userId, role), '1');
  } catch {
    // Ignora falha de storage.
  }
}

export function buildFirstSteps(role: FirstStepsRole, counts: FirstStepsCounts): FirstStepItem[] {
  const matchesCount = counts.matchesCount ?? 0;
  if (role === 'GESTOR') {
    return [
      { id: 'coach', label: 'Cadastrar treinador', hint: 'Adicione quem vai anotar as partidas do clube.', done: (counts.coachesCount ?? 0) > 0, actionLabel: 'Ir para Treinadores' },
      { id: 'athlete', label: 'Cadastrar atleta', hint: 'Monte a lista de atletas que participam dos jogos.', done: (counts.athletesCount ?? 0) > 0, actionLabel: 'Ir para Atletas' },
      { id: 'match', label: 'Criar primeira partida', hint: 'Agende ou inicie um jogo para começar a anotar.', done: matchesCount > 0, actionLabel: 'Ir para Partidas' },
    ];
  }
  if (role === 'COACH') {
    return [
      { id: 'athlete', label: 'Conferir ou cadastrar atletas', hint: 'Deixe os atletas prontos antes da partida.', done: (counts.athletesCount ?? 0) > 0, actionLabel: 'Abrir Atletas' },
      { id: 'match', label: 'Criar primeira partida', hint: 'Abra a tela de placar e marque ponto a ponto.', done: matchesCount > 0, actionLabel: 'Nova Partida' },
    ];
  }
  if (counts.isClubAthlete) {
    return [
      { id: 'history', label: 'Consultar suas partidas', hint: 'Veja seu histórico de jogos e relatórios salvos.', done: matchesCount > 0, actionLabel: 'Ver Partidas' },
    ];
  }
  return [
    { id: 'match', label: 'Registrar primeira partida', hint: 'Escolha os jogadores e comece a anotar um jogo.', done: matchesCount > 0, actionLabel: 'Nova Partida' },
    { id: 'history', label: 'Consultar suas partidas', hint: 'Veja seu histórico de jogos e relatórios salvos.', done: matchesCount > 0, actionLabel: 'Ver Partidas' },
  ];
}

export function isChecklistComplete(steps: readonly FirstStepItem[]): boolean {
  return steps.length > 0 && steps.every((step) => step.done);
}
