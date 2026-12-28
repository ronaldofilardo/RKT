import { test, expect } from '@playwright/test';
import { TestContext } from '../helpers/test-context';

test.describe('Fluxo de Retomada: Dashboard -> Modal -> Scoring', () => {
  let ctx: TestContext;
  let matchId: string;
  let sessionId: string;

  test.beforeAll(async () => {
    ctx = await TestContext.create();

    const legalRes = await ctx.api.post('/api/legal/layer1', {
      data: { acceptTerms: true },
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(legalRes.ok(), `${legalRes.status()} ${await legalRes.text()}`).toBeTruthy();

    const docRes = await ctx.api.post('/api/legal/accept', {
      data: { documentKey: 'B1_TREINADOR_v1', documentVersion: '1.0' },
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(docRes.ok(), `${docRes.status()} ${await docRes.text()}`).toBeTruthy();

    const coachEcaRes = await ctx.api.post('/api/coach/particular/accept-terms', {
      data: {},
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(coachEcaRes.ok(), `${coachEcaRes.status()} ${await coachEcaRes.text()}`).toBeTruthy();

    const mRes = await ctx.api.post('/api/matches', {
      data: {
        player1Id: ctx.athlete1.userId,
        player2Id: ctx.athlete2.userId,
        format: 'BEST_OF_3',
        initialServerId: ctx.athlete1.userId,
      },
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(mRes.ok(), `${mRes.status()} ${await mRes.text()}`).toBeTruthy();
    const match = await mRes.json();
    matchId = match.id ?? match.data?.id;

    const stateRes = await ctx.api.patch(`/api/matches/${matchId}/state`, {
      data: { state: 'IN_PROGRESS', initialServerId: ctx.athlete1.userId },
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(stateRes.ok(), `${stateRes.status()} ${await stateRes.text()}`).toBeTruthy();

    const sRes = await ctx.api.post(`/api/matches/${matchId}/sessions`, {
      data: {},
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(sRes.ok(), `${sRes.status()} ${await sRes.text()}`).toBeTruthy();
    const session = await sRes.json();
    sessionId = session.id;

    const snapshot = JSON.stringify({
      sets: [{ player1: 3, player2: 2 }],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: null,
      secondServe: false,
    });

    const abandonRes = await ctx.api.post(`/api/matches/${matchId}/sessions/${sessionId}/abandon`, {
      data: { matchStateSnapshot: snapshot },
      headers: ctx.authHeader(ctx.coach.token),
    });
    expect(abandonRes.ok(), `${abandonRes.status()} ${await abandonRes.text()}`).toBeTruthy();
  });

  test.afterAll(async () => {
    if (matchId) {
      await ctx.api.delete(`/api/matches/${matchId}?type=soft`, {
        headers: ctx.authHeader(ctx.coach.token),
      });
    }
  });

  test('deve abrir modal de retomada e navegar para scoring após confirmação', async ({ page }) => {
    await ctx.authenticatePage(page, 'coach');

    // 1. Navegação para Minhas Partidas (/historico), onde sessões suspensas são listadas
    await page.goto('/historico');
    await page.waitForLoadState('networkidle');

    // 2. Localizar o card da partida suspensa e retomá-la ao clicar
    const historyHeading = page.locator('#history-heading');
    await expect(historyHeading).toBeVisible({ timeout: 15_000 });

    const suspendedCard = page.locator(`[data-testid="match-card-${matchId}"]`);
    await expect(suspendedCard).toBeVisible({ timeout: 10_000 });
    await suspendedCard.click();

    // 3. Validar navegação para a página de scoring da partida retomada
    await expect(page).toHaveURL(/.*\/scoring/, { timeout: 15_000 });
    await page.waitForLoadState('networkidle');

    // 4. Validar que a tela de scoring foi carregada
    await expect(page.getByTestId('edit-score-button').first()).toBeVisible({ timeout: 20_000 });
  });
});
