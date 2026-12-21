import { buildCtContextId, extractSessionContextId, findContextOption } from '../login-context-id.logic';
import { buildAvailableContexts } from '../login-contexts.logic';
import { resolveLoginArea } from '../login-response.logic';

describe('login-context-id.logic e desambiguação', () => {
  it('gera ID composto e resolve tanto por ID composto quanto por ctId legado', () => {
    const list = [
      { id: buildCtContextId('ct-1', 'GESTOR'), ctId: 'ct-1', role: 'GESTOR', type: 'CT' },
      { id: buildCtContextId('ct-1', 'TREINADOR'), ctId: 'ct-1', role: 'TREINADOR', type: 'CT' },
    ];
    expect(findContextOption(list, 'ct-1::TREINADOR')?.role).toBe('TREINADOR');
    expect(findContextOption(list, 'ct-1')?.role).toBe('GESTOR');
    expect(extractSessionContextId(list[1])).toBe('ct-1');
  });

  it('desambigua GESTOR e TREINADOR no mesmo CT com IDs únicos', () => {
    const contexts = buildAvailableContexts({
      memberships: [
        { kind: 'GESTOR', ctId: 'ct-1', ct: { id: 'ct-1', name: 'CT Alpha', status: 'ACTIVE' } },
        { kind: 'TREINADOR', ctId: 'ct-1', ct: { id: 'ct-1', name: 'CT Alpha', status: 'ACTIVE' } },
      ],
    });
    expect(contexts.map((c) => c.id)).toEqual(['ct-1::GESTOR', 'ct-1::TREINADOR']);
  });

  it('não cria Conta Pessoal artificial para atleta de 1 único clube', () => {
    const contexts = buildAvailableContexts({
      athleteProfile: { playerCts: [{ ctId: 'ct-1', ct: { id: 'ct-1', name: 'CT Alpha', status: 'ACTIVE' } }] },
    });
    expect(contexts).toHaveLength(1);
    expect(contexts[0]).toEqual(expect.objectContaining({ id: 'ct-1::ATLETA', role: 'ATLETA', ctId: 'ct-1' }));
  });

  it('mantém Treinador Particular e Atleta sem clube como contextos distintos', () => {
    const contexts = buildAvailableContexts({
      memberships: [{ kind: 'TREINADOR', ctId: null }],
      athleteProfile: { playerCts: [] },
    });
    expect(contexts.map((c) => c.id)).toEqual(['PARTICULAR', 'ATLETA_PESSOAL']);
    expect(extractSessionContextId(contexts[1])).toBe('PARTICULAR');
  });

  it('resolveLoginArea retorna ATLETA para role ATLETA em CT e PARTICULAR', () => {
    expect(resolveLoginArea({ id: 'ct-1::ATLETA', ctId: 'ct-1', label: 'A', role: 'ATLETA', type: 'CT' })).toBe('ATLETA');
    expect(resolveLoginArea({ id: 'ATLETA_PESSOAL', label: 'A', role: 'ATLETA', type: 'PARTICULAR' })).toBe('ATLETA');
  });
});
