import { classifyLiveActivity } from '../live-activity-status.logic';

const NOW = new Date('2026-12-29T18:00:00.000Z').getTime();
const ago = (ms: number) => new Date(NOW - ms);

describe('classifyLiveActivity', () => {
  it('retorna null quando a partida não está IN_PROGRESS', () => {
    expect(classifyLiveActivity({ state: 'FINISHED', pointCount: 10, hasActiveSession: false, nowMs: NOW })).toBeNull();
    expect(classifyLiveActivity({ state: 'SCHEDULED', pointCount: 0, hasActiveSession: false, nowMs: NOW })).toBeNull();
  });

  it('classifica LIVE_ACTIVE quando sessão ativa tem heartbeat <= 1 min e pontos > 0', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 4, hasActiveSession: true,
      lastHeartbeatAt: ago(30_000), lastPointReceivedAt: ago(90_000), nowMs: NOW,
    });
    expect(res?.status).toBe('LIVE_ACTIVE');
  });

  it('classifica LIVE_ACTIVE em sessão recém-criada sem lastHeartbeatAt usando lastSessionChangeAt', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 2, hasActiveSession: true,
      lastHeartbeatAt: null, lastSessionChangeAt: ago(10_000), nowMs: NOW,
    });
    expect(res?.status).toBe('LIVE_ACTIVE');
  });

  it('classifica LIVE_ACTIVE quando ponto chegou depois da pausa dentro de 1 min (scoringAfterPause)', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 3, hasActiveSession: false,
      lastSessionChangeAt: ago(50_000), lastPointReceivedAt: ago(20_000), nowMs: NOW,
    });
    expect(res?.status).toBe('LIVE_ACTIVE');
  });

  it('classifica PAUSED quando anotador pausou 5s depois do último ponto (sem falso Ao vivo)', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 3, hasActiveSession: false,
      lastPointReceivedAt: ago(25_000), lastSessionChangeAt: ago(20_000), nowMs: NOW,
    });
    expect(res?.status).toBe('PAUSED');
  });

  it('classifica NO_SIGNAL quando sessão ativa está sem sinal entre 1 min e 4h', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 5, hasActiveSession: true,
      lastHeartbeatAt: ago(90_000), lastPointReceivedAt: ago(120_000), nowMs: NOW,
    });
    expect(res?.status).toBe('NO_SIGNAL');
  });

  it('classifica STARTED_NO_POINTS quando pointCount === 0 e atividade <= 4h', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 0, hasActiveSession: true,
      lastHeartbeatAt: ago(15_000), startedAt: ago(30_000), nowMs: NOW,
    });
    expect(res?.status).toBe('STARTED_NO_POINTS');
  });

  it('classifica STALE em horas quando última atividade está entre 4h e 12h', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 8, hasActiveSession: false,
      lastPointReceivedAt: ago(6 * 3_600_000), nowMs: NOW,
    });
    expect(res).toMatchObject({ status: 'STALE', staleHours: 6, staleDays: null });
  });

  it('classifica STALE em dias (mínimo 1d) quando última atividade > 12h e < 24h', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 2, hasActiveSession: true,
      lastHeartbeatAt: ago(15 * 3_600_000), nowMs: NOW,
    });
    expect(res).toMatchObject({ status: 'STALE', staleHours: null, staleDays: 1 });
  });

  it('classifica STALE em dias múltiplos para partidas abandonadas há semanas sem sessão', () => {
    const res = classifyLiveActivity({
      state: 'IN_PROGRESS', pointCount: 0, hasActiveSession: false,
      startedAt: ago(12 * 86_400_000), nowMs: NOW,
    });
    expect(res).toMatchObject({ status: 'STALE', staleHours: null, staleDays: 12 });
  });
});
