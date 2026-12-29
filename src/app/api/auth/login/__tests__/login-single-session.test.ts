import { NextRequest } from 'next/server';
import { decodeJwtPayload } from '@/lib/jwt-client';
import { finalizeLoginSession } from '../login-post-session.logic';
import { rotateSessionForLogin } from '../login-session-rotate.logic';
import { resolveAvailableContexts, resolveClosedContexts } from '../login-contexts.logic';
import { getActor } from '@/services/accessService';

jest.mock('../login-session-rotate.logic', () => ({
  rotateSessionForLogin: jest.fn(),
}));
jest.mock('../login-contexts.logic', () => ({
  resolveAvailableContexts: jest.fn(),
  resolveClosedContexts: jest.fn(),
}));
jest.mock('../login-audit.logic', () => ({
  recordUserLoginAudit: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

const mockRotate = rotateSessionForLogin as jest.Mock;
const mockContexts = resolveAvailableContexts as jest.Mock;
const mockClosed = resolveClosedContexts as jest.Mock;
const mockGetActor = getActor as jest.Mock;

const BASE_USER = {
  id: 'user-single-1',
  name: 'Atleta Teste',
  email: 'atleta@rkt.com',
  cpf: '12345678901',
  role: 'ANNOTATOR',
  isActive: true,
  sessionVersion: 2,
  mustChangePassword: false,
};

describe('Sessão única simultânea no login (finalizeLoginSession)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockClosed.mockResolvedValue([]);
    mockGetActor.mockResolvedValue(null);
  });

  it('rotaciona sessionVersion atomicamente e assina o JWT com o novo sv', async () => {
    mockContexts.mockResolvedValue([{ id: 'PARTICULAR', type: 'PARTICULAR', label: 'Particular' }]);
    mockRotate.mockResolvedValue(3);

    const req = new NextRequest('http://localhost:3000/api/auth/login', { method: 'POST' });
    const res = await finalizeLoginSession({ request: req, user: BASE_USER, requestedContextId: null });
    const token = res.cookies.get('rkt_access_token')?.value ?? '';
    const decoded = await decodeJwtPayload(token);

    expect(res.status).toBe(200);
    expect(mockRotate).toHaveBeenCalledWith('user-single-1', req);
    expect(decoded?.sv).toBe(3);
  });

  it('NÃO rotaciona sessionVersion quando retorna requireContext: true', async () => {
    mockContexts.mockResolvedValue([
      { id: 'ct-1', type: 'CT', role: 'TREINADOR', label: 'CT 1' },
      { id: 'ct-2', type: 'CT', role: 'TREINADOR', label: 'CT 2' },
    ]);

    const req = new NextRequest('http://localhost:3000/api/auth/login', { method: 'POST' });
    const res = await finalizeLoginSession({ request: req, user: BASE_USER, requestedContextId: null });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.requireContext).toBe(true);
    expect(mockRotate).not.toHaveBeenCalled();
  });
});
