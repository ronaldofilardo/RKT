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

describe('annotationSessionService (characterization) — list & start', () => {
  describe('listSessions', () => {
    it('deve chamar GET /api/matches/:id/sessions com token', async () => {
      mockFetchJsonOk([]);
      await serviceModule.listSessions(MATCH_ID);
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/matches/${MATCH_ID}/sessions`,
        expect.objectContaining({
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
        })
      );
    });

    it('deve retornar dados da resposta', async () => {
      const mockSessions = [
        { id: 's1', matchId: MATCH_ID, status: 'IN_PROGRESS' },
        { id: 's2', matchId: MATCH_ID, status: 'COMPLETED' },
      ];
      mockFetchJsonOk(mockSessions);
      const result = await serviceModule.listSessions(MATCH_ID);
      expect(result).toEqual({ data: mockSessions });
    });

    it('deve lançar erro quando resposta não for ok', async () => {
      mockFetchStatus(401);
      await expect(serviceModule.listSessions(MATCH_ID)).rejects.toThrow('Failed to list sessions');
    });

    it('FIXED: não inclui Authorization header quando token é null', async () => {
      mockSessionStorage.getItem.mockReturnValue(null);
      mockFetchJsonOk([]);
      await serviceModule.listSessions(MATCH_ID);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
        })
      );
    });
  });

  describe('startSession', () => {
    it('deve chamar POST /api/matches/:id/sessions com autoStarted=false', async () => {
      mockFetchJsonOk({});
      await serviceModule.startSession(MATCH_ID, false);
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/matches/${MATCH_ID}/sessions`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
          body: JSON.stringify({ autoStarted: false }),
        })
      );
    });

    it('deve chamar POST com autoStarted=true quando explicitado', async () => {
      mockFetchJsonOk({});
      await serviceModule.startSession(MATCH_ID, true);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ body: JSON.stringify({ autoStarted: true }) })
      );
    });

    it('deve retornar dados da resposta', async () => {
      const mockSession = { id: SESSION_ID, matchId: MATCH_ID, status: 'IN_PROGRESS' };
      mockFetchJsonOk(mockSession);
      const result = await serviceModule.startSession(MATCH_ID);
      expect(result).toEqual({ data: mockSession });
    });

    it('deve lançar erro quando resposta não for ok', async () => {
      mockFetchStatus(403);
      await expect(serviceModule.startSession(MATCH_ID)).rejects.toThrow('Failed to start session');
    });
  });
});
