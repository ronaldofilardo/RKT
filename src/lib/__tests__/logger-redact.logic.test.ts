import { redactLogArgs, redactLogValue, redactSensitiveString } from '../logger-redact.logic';

describe('logger-redact.logic (redação de credenciais em logs)', () => {
  it('redige senha e token em query strings e headers Bearer', () => {
    const raw = 'GET /login?identifier=a@b.com&password=Secret123! Bearer eyJhbGciOiJIUzI1NiJ9';
    const clean = redactSensitiveString(raw);

    expect(clean).toContain('password=[REDACTED]');
    expect(clean).toContain('Bearer [REDACTED]');
    expect(clean).not.toContain('Secret123!');
    expect(clean).not.toContain('eyJhbGciOiJIUzI1NiJ9');
  });

  it('redige chaves sensíveis em objetos aninhados sem alterar campos seguros', () => {
    const result = redactLogValue({
      user: 'maria',
      password: '123',
      nested: { authorization: 'Bearer xyz', token: 'abc', role: 'GESTOR' },
    });

    expect(result).toEqual({
      user: 'maria',
      password: '[REDACTED]',
      nested: { authorization: '[REDACTED]', token: '[REDACTED]', role: 'GESTOR' },
    });
  });

  it('preserva instância de Error sem segredo e redige Error com senha na mensagem', () => {
    const safeErr = new Error('Falha de rede');
    const secretErr = new Error('Falha em /login?password=MinhaSenha!');

    expect(redactLogValue(safeErr)).toBe(safeErr);
    const redacted = redactLogValue(secretErr) as Error;
    expect(redacted).toBeInstanceOf(Error);
    expect(redacted.message).toContain('password=[REDACTED]');
    expect(redacted.message).not.toContain('MinhaSenha!');
  });

  it('protege contra objetos circulares em redactLogArgs', () => {
    const circular: Record<string, unknown> = { password: 'segredo' };
    circular.self = circular;

    const [out] = redactLogArgs([circular]) as [Record<string, unknown>];
    expect(out.password).toBe('[REDACTED]');
    expect(out.self).toEqual({ _circular: true });
  });
});
