import { splitAvulsos } from '../avulsos-logic';
import type { MembershipItem, UserItem } from '../types';

function makeUser(id: string, extra: Partial<UserItem> = {}): UserItem {
  return {
    id, name: `User ${id}`, email: `${id}@x.com`, cpf: '1',
    role: 'ANNOTATOR', canOperate: false, isActive: true, createdAt: '2026-01-01',
    ...extra,
  };
}

function makeMembership(
  userId: string, kind: string, ctId: string | null, status = 'ACTIVE',
): MembershipItem {
  return { id: `m-${userId}-${kind}`, userId, kind, ctId, status, createdAt: '2026-01-01' };
}

describe('splitAvulsos (Contas PF)', () => {
  it('inclui apenas atletas independentes sem vínculo ativo a clube', () => {
    const indep = makeUser('a1', { hasPlayer: true, hasPlayerCt: false });
    const clubeCt = makeUser('a2', { hasPlayer: true, hasPlayerCt: true });
    const clubeMem = makeUser('a3', { hasPlayer: true, hasPlayerCt: false });
    const groups = splitAvulsos([indep, clubeCt, clubeMem], [
      makeMembership('a3', 'TREINADOR', 'ct-1', 'ACTIVE'),
    ]);

    expect(groups.atletasComConta).toEqual([indep]);
    expect(groups.pfCount).toBe(1);
  });

  it('agrupa responsáveis legais com GuardianLink ACTIVE, inclusive com duplo papel em academia', () => {
    const resp = makeUser('r1', { hasGuardianLink: true });
    const respGestor = makeUser('r2', { hasGuardianLink: true });
    const semTutela = makeUser('u3', { hasGuardianLink: false });
    const groups = splitAvulsos([resp, respGestor, semTutela], [
      makeMembership('r2', 'GESTOR', 'ct-1', 'ACTIVE'),
    ]);

    expect(groups.responsaveis).toEqual([resp, respGestor]);
    expect(groups.pfCount).toBe(2);
  });

  it('agrupa treinadores particulares sem CT ativo e exclui treinadores ativos de clube', () => {
    const particular = makeUser('c1');
    const suspenso = makeUser('c2');
    const clube = makeUser('c3');
    const groups = splitAvulsos([particular, suspenso, clube], [
      makeMembership('c1', 'TREINADOR', null, 'ACTIVE'),
      makeMembership('c2', 'TREINADOR', 'ct-1', 'SUSPENDED'),
      makeMembership('c3', 'TREINADOR', 'ct-1', 'ACTIVE'),
    ]);

    expect(groups.treinadores).toEqual([particular, suspenso]);
    expect(groups.pfCount).toBe(2);
  });

  it('exclui ADMIN e operadores PLATAFORMA de todos os grupos PF', () => {
    const admin = makeUser('adm', { role: 'ADMIN', hasPlayer: true, hasGuardianLink: true });
    const sup = makeUser('sup', { hasPlayer: true, hasGuardianLink: true });
    const groups = splitAvulsos([admin, sup], [
      makeMembership('sup', 'PLATAFORMA', null, 'ACTIVE'),
      makeMembership('sup', 'TREINADOR', null, 'ACTIVE'),
    ]);

    expect(groups.atletasComConta).toEqual([]);
    expect(groups.responsaveis).toEqual([]);
    expect(groups.treinadores).toEqual([]);
    expect(groups.pfCount).toBe(0);
  });

  it('deduplica pfCount quando um usuário acumula dois papéis PF', () => {
    const dual = makeUser('d1', { hasPlayer: true, hasPlayerCt: false, hasGuardianLink: true });
    const groups = splitAvulsos([dual], []);

    expect(groups.atletasComConta).toEqual([dual]);
    expect(groups.responsaveis).toEqual([dual]);
    expect(groups.pfCount).toBe(1);
  });
});
