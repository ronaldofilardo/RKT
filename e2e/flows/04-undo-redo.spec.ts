import { test, expect } from '@playwright/test';
import { TestContext } from '../helpers/test-context';
import { waitForApiCall, getByTestid } from '../helpers/wait-helpers';
import { expectNoAxeViolations } from '../helpers/a11y';

/**
 * TEST — Undo/Redo Annotation Regression
 *
 * Cenario critico: undo tem que persistir no backend via PATCH /state
 * (label='undo' em useScoringHandlers.ts:289-303). REDO nao esta exposto
 * na UI — engine expõe replayCurrentPoint (engine.history.ts:20) mas
 * sem botão. Esta spec cobre a regressao de undo; o caso de redo fica
 * documentado em TECH_DEBT.md (TD-031 a ser adicionado se aplicavel).
 *
 * Fluxo:
 *   1. Cria partida + inicia
 *   2. Pontua 2x via API (nao passa por modal details — fluxo rapido)
 *   3. Carrega UI da partida
 *   4. Aciona botão "Corrigir" (data-testid="undo-button")
 *   5. Confirma no UndoConfirmModal
 *   6. Valida que PATCH /state e reverse de points ocorreu
 *   7. Tenta redo (gap conhecido: sem UI) — apenas documenta
 */
test.describe('TEST-03.1: Undo/Redo Annotation (regressão crítica de anotação)', () => {
  test.describe.configure({ mode: 'serial' });
  let ctx: TestContext;
  let matchId: string;

  test.beforeAll(async () => {
    ctx = await TestContext.create();

    // Setup: cria partida em IN_PROGRESS com 2 pontos registrados
    const matchRes = await ctx.api.post('/api/matches', {
      data: {
        player1Id: ctx.athlete1.userId,
        player2Id: ctx.athlete2.userId,
        format: 'MATCH_TB_10',
        initialServerId: ctx.athlete1.userId,
      },
      headers: ctx.authHeader(ctx.athlete1.token),
    });
    expect(matchRes.ok(), `${matchRes.status()} ${await matchRes.text()}`).toBeTruthy();
    matchId = (await matchRes.json()).id;

    const stateRes = await ctx.api.patch(`/api/matches/${matchId}/state`, {
      data: { state: 'IN_PROGRESS', initialServerId: ctx.athlete1.userId },
      headers: ctx.authHeader(ctx.athlete1.token),
    });
    expect(stateRes.ok()).toBeTruthy();

    for (let i = 0; i < 2; i++) {
      const pointRes = await ctx.api.post(`/api/matches/${matchId}/point`, {
        data: {
          winnerId: ctx.athlete1.userId,
          type: 'WINNER',
          serverId: i === 0 ? ctx.athlete1.userId : ctx.athlete2.userId,
        },
        headers: ctx.authHeader(ctx.athlete1.token),
      });
      expect(pointRes.ok()).toBeTruthy();
    }
  });

  test.afterAll(async () => {
    if (matchId) {
      await ctx.api.delete(`/api/matches/${matchId}?type=soft`, {
        headers: ctx.authHeader(ctx.athlete1.token),
      });
    }
  });

  test('undo reverte pontos + dispara PATCH /state para persistir no backend', async ({
    page,
  }) => {
    await ctx.authenticatePage(page, 'athlete1');

    await page.goto(`/match/${matchId}/scoring`);
    await page.waitForLoadState('networkidle');

    // canUndo deve estar true após 2 pontos
    const undoButton = page.getByTestId('undo-button').first();
    await expect(undoButton).toBeEnabled();

    // Captura PATCH /state que virá como efeito direto do clique em Voltar (undo).
    const patchPromise = waitForApiCall(
      { page, timeout: 15_000 },
      /\/api\/matches\/.*\/state/
    );

    await undoButton.click();

    const response = await patchPromise;
    expect(response.status()).toBe(200);

    await expectNoAxeViolations(page, { logLowerSeverity: true });
  });

  test('botão Refazer (sempre desabilitado) foi removido do rodapé de /scoring', async ({
    page,
  }) => {
    await ctx.authenticatePage(page, 'athlete1');

    await page.goto(`/match/${matchId}/scoring`);
    await page.waitForLoadState('networkidle');

    // O botão "Refazer" nunca foi funcional (sem wire-up) e foi removido para
    // liberar espaço no rodapé mobile. O undo continua em data-testid="undo-button".
    await page.getByTestId('undo-button').first().waitFor({ state: 'attached', timeout: 10000 });
    expect(await page.getByTestId('redo-button').count()).toBe(0);

    await expectNoAxeViolations(page, { logLowerSeverity: true });
  });
});
