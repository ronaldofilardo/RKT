import type { OnboardingStepContent } from '@/app/onboarding/onboarding-content.types';
import type { ReportViewTab } from './report-view-tab-bar';

export interface ReportTourStep extends OnboardingStepContent {
  tab: ReportViewTab;
}

const REPORT_TOUR_SEEN_KEY = 'rkt_report_tour_seen_v1';

export function isReportTourSeen(): boolean {
  if (typeof window === 'undefined') return true;
  try { return window.localStorage.getItem(REPORT_TOUR_SEEN_KEY) === '1'; } catch { return true; }
}

export function markReportTourSeen(): void {
  try { window.localStorage.setItem(REPORT_TOUR_SEEN_KEY, '1'); } catch {}
}

export function buildReportTourSteps(options: {
  hasAdvancedStats: boolean;
  isDoubles: boolean;
}): ReportTourStep[] {
  const summaryStep: ReportTourStep = {
    label: 'Abas',
    title: 'Visão geral e abas do relatório',
    description: 'Use Resumo para leitura rápida, Estatísticas Avançadas para análise tática e Timeline para auditoria ponto a ponto. Se houver divergência no histórico, o aviso de integridade aparece logo acima.',
    highlights: [],
    tab: 'summary',
    targetSelector: '[data-tour="report-tabs"]',
  };

  const advancedSteps: ReportTourStep[] = [
    {
      label: 'Cabeçalho',
      title: 'Placar, tempo efetivo e contexto',
      description: 'Compare Tempo Total × Tempo Efetivo estimado (s/ponto), piso e clima para avaliar partidas equivalentes sem distorção.',
      highlights: [],
      tab: 'advanced',
      targetSelector: '[data-tour="report-adv-header"]',
    },
    {
      label: 'Lente por Set',
      title: 'Lente por Set e Mini Radar',
      description: 'Filtre por set individual ou partida completa para isolar onde o desempenho subiu, caiu ou virou o jogo.',
      highlights: [],
      tab: 'advanced',
      targetSelector: '[data-tour="report-set-lens"]',
    },
    {
      label: 'Fio do Jogo',
      title: 'Fio do Jogo (momentum e streaks)',
      description: 'A trilha cronológica evidencia sequências, runs e quebras para localizar oscilações mentais e pontos de virada.',
      highlights: [],
      tab: 'advanced',
      targetSelector: '[data-tour="report-fio-do-jogo"]',
    },
    {
      label: 'Heatmap',
      title: 'Heatmap (alimentado pelo Quique)',
      description: 'Ative 📍 Quique em /scoring e marque pelo menos 3 quiques na partida para liberar duas quadras com filtros por jogador e zonas de ataque/erro.',
      highlights: [],
      tab: 'advanced',
      targetSelector: '[data-tour="report-heatmap"]',
    },
    {
      label: 'Golpes',
      title: options.isDoubles
        ? 'Agressividade, golpes e quebra por duplista'
        : 'Agressividade, pressão e matriz de golpes',
      description: options.isDoubles
        ? 'Separa Winners, EF e ENF por lado (FH/BH), métricas de pressão e o desempenho individual de cada jogador da dupla.'
        : 'Separa Winners, EF e ENF por lado (FH/BH), Break Points, Clutch e a matriz completa de golpes e definições.',
      highlights: [],
      tab: 'advanced',
      targetSelector: '[data-tour="report-strokes"]',
    },
  ];

  const timelineStep: ReportTourStep = {
    label: 'Timeline',
    title: 'Auditoria ponto a ponto',
    description: 'Confira a sequência real de saque e devolução, detalhes de ACE/DF e as observações em texto ou áudio gravadas durante o jogo.',
    highlights: [],
    tab: 'timeline',
    targetSelector: '[data-tour="report-timeline"]',
  };

  return options.hasAdvancedStats
    ? [summaryStep, ...advancedSteps, timelineStep]
    : [summaryStep, timelineStep];
}
