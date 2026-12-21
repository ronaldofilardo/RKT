import { processLoginSuccess } from '../login-success.logic';
import type { LoginResponse } from '@/lib/auth-client-login';

jest.mock('@/lib/auth-client', () => ({
  writeToSessionOnly: jest.fn(),
}));

describe('processLoginSuccess', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const baseResponse: LoginResponse = {
    activeArea: 'TREINADOR_AVULSO',
    availableAreas: [{ code: 'TREINADOR_AVULSO' }],
    user: { id: 'u1', name: 'User 1', email: 'u1@test.com', role: 'TREINADOR', mustChangePassword: false },
  };

  it('redireciona para /trocar-senha se mustChangePassword for true', async () => {
    const data = { ...baseResponse, user: { ...baseResponse.user, mustChangePassword: true } };
    await processLoginSuccess(data, new URLSearchParams(), mockPush);
    expect(mockPush).toHaveBeenCalledWith('/trocar-senha');
  });

  it('redireciona para home da área ativa se resposta possuir activeArea e apenas 1 área', async () => {
    await processLoginSuccess(baseResponse, new URLSearchParams(), mockPush);
    expect(mockPush).toHaveBeenCalledWith('/treinador');
  });

  it('vai direto para a home quando activeArea já foi definida mesmo com múltiplas áreas', async () => {
    const data: LoginResponse = {
      ...baseResponse,
      activeArea: 'TREINADOR_AVULSO',
      availableAreas: [{ code: 'TREINADOR_AVULSO' }, { code: 'ATLETA' }],
    };
    await processLoginSuccess(data, new URLSearchParams(), mockPush);
    expect(mockPush).toHaveBeenCalledWith('/treinador');
  });

  it('redireciona para /escolher-area se não houver activeArea nem activeContextId com múltiplas áreas', async () => {
    const data: LoginResponse = {
      ...baseResponse,
      activeArea: null,
      activeContextId: null,
      availableAreas: [{ code: 'TREINADOR_AVULSO' }, { code: 'ATLETA' }],
    };
    await processLoginSuccess(data, new URLSearchParams(), mockPush);
    expect(mockPush).toHaveBeenCalledWith('/escolher-area');
  });

  it('respeita parâmetro next seguro se fornecido', async () => {
    const params = new URLSearchParams('next=%2Fmatch%2Fnew');
    await processLoginSuccess(baseResponse, params, mockPush);
    expect(mockPush).toHaveBeenCalledWith('/match/new');
  });

  it('bloqueia parâmetro next malicioso usando fallback da área', async () => {
    const params = new URLSearchParams('next=https%3A%2F%2Fevil.com');
    await processLoginSuccess(baseResponse, params, mockPush);
    expect(mockPush).toHaveBeenCalledWith('/treinador');
  });

  it('bloqueia next=/suporte para usuário sem área de suporte caindo no defaultHome', async () => {
    const params = new URLSearchParams('next=%2Fsuporte');
    await processLoginSuccess(baseResponse, params, mockPush);
    expect(mockPush).toHaveBeenCalledWith('/treinador');
  });

  it('permite next=/suporte para usuário com área SUPORTE', async () => {
    const data: LoginResponse = {
      ...baseResponse,
      activeArea: 'SUPORTE',
      availableAreas: [{ code: 'SUPORTE' }],
      user: { ...baseResponse.user, role: 'SUPORTE' },
    };
    const params = new URLSearchParams('next=%2Fsuporte');
    await processLoginSuccess(data, params, mockPush);
    expect(mockPush).toHaveBeenCalledWith('/suporte');
  });
});
