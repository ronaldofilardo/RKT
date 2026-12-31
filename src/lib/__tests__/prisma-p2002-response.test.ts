import { reportApiError } from '../api-response.logic';
import { getPrismaUniqueTarget, resolvePlayerUniqueConflict } from '../prisma-error.logic';

describe('prisma P2002 helpers and global safety net', () => {
  it('normaliza target array, string e ignora outros códigos', () => {
    expect(getPrismaUniqueTarget({ code: 'P2002', meta: { target: ['cpfHash'] } })).toBe('cpfhash');
    expect(getPrismaUniqueTarget({ code: 'P2002', meta: { target: 'Player_cpfHash_unique_idx' } })).toBe('player_cpfhash_unique_idx');
    expect(getPrismaUniqueTarget({ code: 'P2025' })).toBeNull();
  });

  it('resolvePlayerUniqueConflict separa cpfHash, nickname e outros alvos', () => {
    const cpfErr = resolvePlayerUniqueConflict({ code: 'P2002', meta: { target: ['cpfHash'] } });
    const nickErr = resolvePlayerUniqueConflict({ code: 'P2002', meta: { target: ['nickname'] } });
    const otherErr = resolvePlayerUniqueConflict({ code: 'P2002', meta: { target: ['foo'] } });

    expect(cpfErr?.details).toEqual({ code: 'CPF_ALREADY_IN_USE' });
    expect(cpfErr?.message).toBe('Este CPF já está cadastrado para outro atleta.');
    expect(nickErr?.details).toEqual({ code: 'NICKNAME_TAKEN' });
    expect(otherErr?.details).toEqual({ code: 'CONFLICT' });
  });

  it('reportApiError converte P2002 não tratado em 409 genérico anti-enumeração', async () => {
    const res = reportApiError({ code: 'P2002', meta: { target: ['cpf'] } });
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toBe('CONFLICT');
    expect(body.message).toBe('Registro já existe ou conflita com dados existentes.');
    expect(body.message.toLowerCase()).not.toContain('cpf');
  });
});
