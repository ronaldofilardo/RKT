import { assertPlayerSelfEditAllowed } from '../player-minor-guard.logic';

const adultBirthDate = new Date(1995, 0, 1);
const minorBirthDate = new Date(new Date().getFullYear() - 14, 0, 1);

describe('assertPlayerSelfEditAllowed', () => {
  it('permite edição quando Player não tem userId (cadastro legado/sem conta)', () => {
    expect(assertPlayerSelfEditAllowed({ userId: null, birthDate: null }, { id: 'p-1', role: 'ANNOTATOR' }, '12345678901')).toEqual({ allowed: true });
  });

  it('permite auto-edição de atleta adulto sem alterar CPF', () => {
    expect(assertPlayerSelfEditAllowed({ userId: 'u-1', birthDate: adultBirthDate }, { id: 'u-1', role: 'ANNOTATOR' })).toEqual({ allowed: true });
  });

  it('bloqueia auto-edição de atleta menor (birthDate menor)', () => {
    expect(assertPlayerSelfEditAllowed({ userId: 'u-1', birthDate: minorBirthDate }, { id: 'u-1', role: 'ANNOTATOR' })).toEqual(
      expect.objectContaining({ allowed: false, status: 403 }),
    );
  });

  it('bloqueia auto-edição de atleta com birthDate null (conservador)', () => {
    expect(assertPlayerSelfEditAllowed({ userId: 'u-1', birthDate: null }, { id: 'u-1', role: 'ANNOTATOR' })).toEqual(
      expect.objectContaining({ allowed: false, status: 403 }),
    );
  });

  it('bloqueia alteração de CPF quando Player possui userId', () => {
    expect(assertPlayerSelfEditAllowed({ userId: 'u-1', birthDate: adultBirthDate }, { id: 'u-1', role: 'ANNOTATOR' }, '52998224725')).toEqual(
      expect.objectContaining({ allowed: false, status: 403, message: 'CPF não pode ser alterado' }),
    );
  });

  it('permite ADMIN editar dados esportivos de atleta menor sem CPF', () => {
    expect(assertPlayerSelfEditAllowed({ userId: 'u-1', birthDate: minorBirthDate }, { id: 'u-admin', role: 'ADMIN' })).toEqual({ allowed: true });
  });
});
