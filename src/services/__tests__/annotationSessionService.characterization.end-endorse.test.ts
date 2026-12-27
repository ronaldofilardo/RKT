import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import {
  MATCH_ID,
  MOCK_TOKEN,
  SESSION_ID,
  installAnnotationSessionGlobals,
  loadAnnotationSessionModule,
  mockFetchJsonOk,
  mockFetchStatus,
  mockSessionStorage,
} from './annotationSessionCharacterizationTestKit';

installAnnotationSessionGlobals();
let serviceModule: any;

beforeEach(() => {
  jest.resetAllMocks();
  serviceModule = loadAnnotationSessionModule();
  mockSessionStorage.getItem.mockReturnValue(MOCK_TOKEN);
});

afterEach(() => {
  jest.resetModules();
});

describe('annotationSessionService (characterization) — end & endorse', () => {
  describe('endSession', () => {
    it('deve chamar PATCH /api/matches/:id/sessions/:sessionId com status=ABANDONED', async () => {
      mockFetchJsonOk({});
      await serviceModule.endSession(MATCH_ID, SESSION_ID, undefined, 'ABANDONED');
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/matches/${MATCH_ID}/sessions/${SESSION_ID}`,
        expect.objectContaining({
          method: 'PATCH',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
          body: JSON.stringify({ status: 'ABANDONED' }),
        })
      );
    });

    it('deve chamar PATCH com status=COMPLETED e finalState', async () => {
      const finalState = { sets: [{ player1: 6, player2: 4 }] };
      mockFetchJsonOk({});
      await serviceModule.endSession(MATCH_ID, SESSION_ID, finalState, 'COMPLETED');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          body: JSON.stringify({ status: 'COMPLETED', finalState }),
        })
      );
    });

    it('deve omitir finalState quando undefined', async () => {
      mockFetchJsonOk({});
      await serviceModule.endSession(MATCH_ID, SESSION_ID, undefined, 'COMPLETED');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ body: JSON.stringify({ status: 'COMPLETED' }) })
      );
    });

    it('deve usar status=ABANDONED como default', async () => {
      mockFetchJsonOk({});
      await serviceModule.endSession(MATCH_ID, SESSION_ID);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ body: JSON.stringify({ status: 'ABANDONED' }) })
      );
    });

    it('deve lançar erro quando resposta não for ok', async () => {
      mockFetchStatus(404);
      await expect(serviceModule.endSession(MATCH_ID, SESSION_ID)).rejects.toThrow('Failed to end session');
    });
  });

  describe('endorseSession', () => {
    it('deve chamar POST /api/matches/:id/sessions/:sessionId/endorse', async () => {
      mockFetchJsonOk({});
      await serviceModule.endorseSession(MATCH_ID, SESSION_ID);
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/matches/${MATCH_ID}/sessions/${SESSION_ID}/endorse`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
          body: JSON.stringify({}),
        })
      );
    });

    it('deve retornar dados da resposta', async () => {
      const mockEndorsement = { id: 'endorse-123', sessionId: SESSION_ID, endorsedAt: new Date() };
      mockFetchJsonOk(mockEndorsement);
      const result = await serviceModule.endorseSession(MATCH_ID, SESSION_ID);
      expect(result).toEqual({ data: mockEndorsement });
    });

    it('deve lançar erro quando resposta não for ok', async () => {
      mockFetchStatus(409);
      await expect(serviceModule.endorseSession(MATCH_ID, SESSION_ID)).rejects.toThrow('Failed to endorse session');
    });
  });
});
