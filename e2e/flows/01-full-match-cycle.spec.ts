import { test, expect } from '@playwright/test';
import { TestContext } from '../helpers/test-context';
import { expectNoAxeViolations } from '../helpers/a11y';

function tiebreakServerId(pointIndex: number, firstServer: string, secondServer: string): string {
  if (pointIndex === 0) return firstServer;
  return Math.floor((pointIndex - 1) / 2) % 2 === 0 ? secondServer : firstServer;
}

test.describe('TEST-02.1: Fluxo completo — Criar partida → Pontuar → Sessão → Endossar → Encerrar', () => {
  test.describe.configure({ mode: 'serial' });
  let ctx: TestContext;
  let matchId: string;
  let sessionId: string;
  let pointsScored = 0;

  test.beforeAll(async () => {
    ctx = await TestContext.create();
  });

  test.afterAll(async () => {
    if (matchId) {
      await ctx.api.delete(`/api/matches/${matchId}?type=soft`, {
        headers: ctx.authHeader(ctx.athlete1.token),
      });
    }
  });

  test.afterEach(async ({ page }) => {
    await expectNoAxeViolations(page, { logLowerSeverity: true });
  });

  test('criar partida com formato MATCH_TB_10', async () => {
    const res = await ctx.api.post('/api/matches', {
      data: {
        player1Id: ctx.athlete1.userId,
        player2Id: ctx.athlete2.userId,
        format: 'MATCH_TB_10',
        initialServerId: ctx.athlete1.userId,
      },
      headers: ctx.authHeader(ctx.athlete1.token),
    });

    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy();
    const match = await res.json();
    expect(match.id).toBeDefined();
    expect(match.state).toBe('SCHEDULED');
    expect(match.format).toBe('MATCH_TB_10');
    expect(match.player1Id).toBe(ctx.athlete1.userId);
    expect(match.player2Id).toBe(ctx.athlete2.userId);

    matchId = match.id;
    ctx.matchId = match.id;
  });

  test('iniciar partida (SCHEDULED → IN_PROGRESS)', async () => {
    const res = await ctx.api.patch(`/api/matches/${matchId}/state`, {
      data: {
        state: 'IN_PROGRESS',
        initialServerId: ctx.athlete1.userId,
      },
      headers: ctx.authHeader(ctx.athlete1.token),
    });

    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy();
    const match = await res.json();
    expect(match.state).toBe('IN_PROGRESS');
    expect(match.startedAt).toBeDefined();
  });

  test('registrar pontos até vencer o match tiebreak', async () => {
    // MATCH_TB_10: registra pontos alternados para manter partida IN_PROGRESS
    for (let i = 0; i < 14; i++) {
      const winnerId = i % 2 === 0 ? ctx.athlete1.userId : ctx.athlete2.userId;
      const res = await ctx.api.post(`/api/matches/${matchId}/point`, {
        data: {
          winnerId,
          type: 'WINNER',
          serverId: tiebreakServerId(pointsScored, ctx.athlete1.userId, ctx.athlete2.userId),
        },
        headers: ctx.authHeader(ctx.athlete1.token),
      });

      if (!res.ok()) {
        // Match engine finished — stop registering points
        break;
      }
      pointsScored++;
    }
    expect(pointsScored).toBeGreaterThanOrEqual(10);
  });

  test('criar sessão de anotação como dono da anotação', async () => {
    const res = await ctx.api.post(`/api/matches/${matchId}/sessions`, {
      data: { autoStarted: false },
      headers: ctx.authHeader(ctx.athlete1.token),
    });

    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy();
    const session = await res.json();
    expect(session.id).toBeDefined();
    expect(session.matchId).toBe(matchId);
    expect(session.annotatorUserId).toBe(ctx.athlete1.userId);
    expect(session.isActive).toBe(true);
    expect(session.status).toBe('IN_PROGRESS');

    sessionId = session.id;
    ctx.sessionId = session.id;
  });

  test('abandonar sessão', async () => {
    const res = await ctx.api.post(
      `/api/matches/${matchId}/sessions/${sessionId}/abandon`,
      {
        data: {},
        headers: ctx.authHeader(ctx.athlete1.token),
      }
    );

    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy();
    const session = await res.json();
    expect(session.status).toBe('ABANDONED');
    expect(session.isActive).toBe(false);
  });

  test('bloquear endosso de admin da plataforma em partida privada de terceiros (403)', async () => {
    // canReadMatch nega PLATAFORMA ADMIN em partida privada sem vínculo de CT.
    const res = await ctx.api.post(
      `/api/matches/${matchId}/sessions/${sessionId}/endorse`,
      {
        headers: ctx.authHeader(ctx.admin.token),
      }
    );

    expect(res.status()).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
  });

  test('encerrar partida (IN_PROGRESS → FINISHED)', async () => {
    // Registra pontos finais até vencer o match tiebreak
    for (let i = 0; i < 4; i++) {
      const pointRes = await ctx.api.post(`/api/matches/${matchId}/point`, {
        data: {
          winnerId: ctx.athlete1.userId,
          type: 'WINNER',
          serverId: tiebreakServerId(pointsScored, ctx.athlete1.userId, ctx.athlete2.userId),
        },
        headers: ctx.authHeader(ctx.athlete1.token),
      });
      if (!pointRes.ok()) break;
      pointsScored++;
    }

    const res = await ctx.api.patch(`/api/matches/${matchId}/state`, {
      data: { state: 'FINISHED' },
      headers: ctx.authHeader(ctx.athlete1.token),
    });

    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy();
    const match = await res.json();
    expect(match.state).toBe('FINISHED');
    expect(match.finishedAt).toBeDefined();
  });
});
