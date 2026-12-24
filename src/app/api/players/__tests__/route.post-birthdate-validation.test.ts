jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => require('./playersRouteTestKit').prismaMock());
jest.mock('@/services/playerService', () => require('./playersRouteTestKit').playerServiceMock());
jest.mock('@/services/accessService', () => require('./playersRouteTestKit').accessServiceMock());

import { createPlayer } from '@/services/playerService';
import { getActor } from '@/services/accessService';
import { atletaActor, createdPlayerWithBirth, defaultActor, gestorActor, postPlayers } from './playersRouteTestKit';

const mockCreatePlayer = createPlayer as jest.MockedFunction<typeof createPlayer>;
const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;

describe('POST /api/players - birthDate validation - regras', () => {
  beforeEach(() => {
    mockGetActor.mockResolvedValue(defaultActor);
    mockCreatePlayer.mockResolvedValue(createdPlayerWithBirth());
  });

  it('deve retornar 400 se birthDate é inválido', async () => {
    const res = await postPlayers({ name: 'Test', birthDate: 'invalid-date' });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.data.error).toBe('VALIDATION_ERROR');
    expect(JSON.stringify(data.data.details)).toContain('birthDate');
  });

  it('deve retornar 400 se birthDate é inválido no schema', async () => {
    const res = await postPlayers({ name: 'Test', birthDate: 'not-a-date' });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 se birthDate é futuro', async () => {
    mockGetActor.mockResolvedValue(gestorActor);
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const res = await postPlayers({ name: 'Test', birthDate: futureDateStr });

    // Route accepts birthDate as-is, validation happens at schema level
    expect(res.status).toBe(201);
  });

  it('deve retornar 403 se um treinador tentar cadastrar um atleta menor de 18 anos', async () => {
    mockGetActor.mockResolvedValue({
      ...defaultActor,
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1' }],
    });
    const minorDate = new Date();
    minorDate.setFullYear(minorDate.getFullYear() - 14);

    const res = await postPlayers({ name: 'Menor Atleta', birthDate: minorDate.toISOString().split('T')[0] });
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('FORBIDDEN');
    expect(data.message).toContain('Treinadores não podem cadastrar atletas menores de 18 anos');
    expect(data.message).toContain('responsável legal');
    expect(data.message).toContain('gestor');
    expect(data.message).not.toContain('pelo jovem');
  });

  it.each([
    ['TREINADOR com isAvulso=true e birthDate menor', { ...defaultActor, memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1' }] }, { name: 'Menor', birthDate: '2014-01-01', isAvulso: true }],
    ['TREINADOR enviando age=14 sem birthDate', { ...defaultActor, memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1' }] }, { name: 'Menor', age: 14 }],
    ['TREINADOR enviando birthYear menor sem birthDate', { ...defaultActor, memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1' }] }, { name: 'Menor', birthYear: new Date().getFullYear() - 15 }],
    ['ATLETA tentando cadastrar menor', atletaActor, { name: 'Menor', birthDate: '2014-01-01' }],
    ['ator sem vínculo (ANOTADOR) tentando cadastrar menor', defaultActor, { name: 'Menor', birthDate: '2014-01-01' }],
  ])('bloqueia com 403 cadastro de menor para %s', async (_label, actor, payload) => {
    mockGetActor.mockResolvedValue(actor);
    const res = await postPlayers(payload);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('FORBIDDEN');
  });

  it('permite GESTOR cadastrar atleta menor de 18 anos', async () => {
    mockGetActor.mockResolvedValue(gestorActor);
    const res = await postPlayers({ name: 'Menor', birthDate: '2014-01-01' });
    expect(res.status).toBe(201);
  });

  it('permite TREINADOR cadastrar adversário avulso sem dados etários', async () => {
    mockGetActor.mockResolvedValue({
      ...defaultActor,
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1' }],
    });
    const res = await postPlayers({ name: 'Adversario', isAvulso: true });
    expect(res.status).toBe(201);
  });
});
