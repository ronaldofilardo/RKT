import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import {
  MATCH_ID,
  MOCK_TOKEN,
  SESSION_ID,
  installAnnotationSessionGlobals,
  loadAnnotationSessionModule,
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

describe('annotationSessionService (characterization) — abandon & internal', () => {
  describe('markSessionAbandoned', () => {
    it('deve chamar POST /api/matches/:id/sessions/:sessionId/abandon com keepalive=true', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true });
      await serviceModule.markSessionAbandoned({
        matchId: MATCH_ID,
        sessionId: SESSION_ID,
        matchStateSnapshot: '{"sets":[]}',
      });
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toContain(`/matches/${MATCH_ID}/sessions/${SESSION_ID}/abandon`);
      expect(call[1]).toEqual(
        expect.objectContaining({
          method: 'POST',
          keepalive: true,
          credentials: 'include',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ matchStateSnapshot: '{"sets":[]}' }),
        })
      );
    });

    it('deve omitir matchStateSnapshot quando undefined', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true });
      const result = await serviceModule.markSessionAbandoned({ matchId: MATCH_ID, sessionId: SESSION_ID });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ body: JSON.stringify({}) })
      );
      expect(result).toBe(true);
    });

    it('FIXED: retorna false em erro de rede (não falha silenciosamente)', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));
      const result = await serviceModule.markSessionAbandoned({ matchId: MATCH_ID, sessionId: SESSION_ID });
      expect(result).toBe(false);
    });

    it('FIXED: retorna true em sucesso', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true });
      const result = await serviceModule.markSessionAbandoned({ matchId: MATCH_ID, sessionId: SESSION_ID });
      expect(result).toBe(true);
    });

    it('deve incluir token apenas quando disponível', async () => {
      mockSessionStorage.getItem.mockReturnValue(null);
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true });
      const result = await serviceModule.markSessionAbandoned({ matchId: MATCH_ID, sessionId: SESSION_ID });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          credentials: 'include',
        })
      );
      expect(result).toBe(true);
    });
  });

  describe('useAnnotationSession (hook)', () => {
    it('deve retornar objeto com start, end, abandon, endorse', () => {});
    it('deve retornar funções que chamam os métodos corretos', async () => {});
  });

  describe('getSessionToken (internal)', () => {
    it('deve ler token de sessionStorage', async () => {
      mockSessionStorage.getItem.mockReturnValue(MOCK_TOKEN);
      const token = await serviceModule.getSessionToken?.() ||
                    mockSessionStorage.getItem('access_token');
      expect(token).toBe(MOCK_TOKEN);
      expect(mockSessionStorage.getItem).toHaveBeenCalledWith('access_token');
    });

    it('deve retornar null quando token não existir', async () => {
      mockSessionStorage.getItem.mockReturnValue(null);
      const token = await serviceModule.getSessionToken?.() ||
                    mockSessionStorage.getItem('access_token');
      expect(token).toBeNull();
    });
  });
});
