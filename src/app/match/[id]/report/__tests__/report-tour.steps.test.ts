/**
 * @jest-environment jsdom
 */
import {
  buildReportTourSteps,
  isReportTourSeen,
  markReportTourSeen,
} from '../report-tour.steps';

describe('report-tour.steps', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('retorna 7 passos completos quando há estatísticas avançadas', () => {
    const steps = buildReportTourSteps({ hasAdvancedStats: true, isDoubles: false });
    expect(steps).toHaveLength(7);
    expect(steps[0].tab).toBe('summary');
    expect(steps[1].tab).toBe('advanced');
    expect(steps[6].tab).toBe('timeline');
  });

  it('pula passos avançados quando não há advancedStats', () => {
    const steps = buildReportTourSteps({ hasAdvancedStats: false, isDoubles: false });
    expect(steps).toHaveLength(2);
    expect(steps.map((s) => s.tab)).toEqual(['summary', 'timeline']);
  });

  it('adapta o passo de golpes para duplas', () => {
    const steps = buildReportTourSteps({ hasAdvancedStats: true, isDoubles: true });
    expect(steps[5].title).toContain('duplista');
  });

  it('persiste flag de primeira visita do tour em localStorage', () => {
    expect(isReportTourSeen()).toBe(false);
    markReportTourSeen();
    expect(isReportTourSeen()).toBe(true);
  });
});
