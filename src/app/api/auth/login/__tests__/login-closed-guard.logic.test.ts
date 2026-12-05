import { evaluateClosedLoginGuard } from '../login-closed-guard.logic';

describe('evaluateClosedLoginGuard', () => {
  const closed = [{ ctId: 'ct-1', clubName: 'Clube Alpha', decidedAt: '2026-12-01T00:00:00Z' }];

  it('permite login quando não há clubes encerrados', () => {
    const res = evaluateClosedLoginGuard({ availableContexts: [], closedContexts: [], chosenContextId: null });
    expect(res.action).toBe('ALLOW');
  });

  it('bloqueia login quando há clube encerrado e nenhum contexto disponível', () => {
    const res = evaluateClosedLoginGuard({ availableContexts: [], closedContexts: closed, chosenContextId: null });
    expect(res.action).toBe('BLOCK_CLUB_CLOSED');
    expect(res.message).toContain('Clube Alpha');
  });

  it('exige seleção de contexto quando há clube encerrado mas resta conta pessoal', () => {
    const res = evaluateClosedLoginGuard({
      availableContexts: [{ id: 'PARTICULAR', label: 'Conta Pessoal (Atleta)', role: 'ATLETA', type: 'PARTICULAR' }],
      closedContexts: closed,
      chosenContextId: null,
    });
    expect(res.action).toBe('REQUIRE_CONTEXT');
  });

  it('permite login quando o usuário já escolheu um contexto válido', () => {
    const res = evaluateClosedLoginGuard({
      availableContexts: [{ id: 'PARTICULAR', label: 'Conta Pessoal (Atleta)', role: 'ATLETA', type: 'PARTICULAR' }],
      closedContexts: closed,
      chosenContextId: 'PARTICULAR',
    });
    expect(res.action).toBe('ALLOW');
  });
});
