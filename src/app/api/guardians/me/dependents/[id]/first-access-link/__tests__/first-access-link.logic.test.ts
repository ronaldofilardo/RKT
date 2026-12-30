import { issueDependentFirstAccessLink } from '../first-access-link.logic';

const mockPlayerFindUnique = jest.fn();
const mockGuardianLinkFindFirst = jest.fn();
const mockUserFindUnique = jest.fn();
const mockUserFindFirst = jest.fn();
const mockAuditCreate = jest.fn();
const mockIssueLink = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findUnique: (...a: unknown[]) => mockPlayerFindUnique(...a) },
    guardianLink: { findFirst: (...a: unknown[]) => mockGuardianLinkFindFirst(...a) },
    user: {
      findUnique: (...a: unknown[]) => mockUserFindUnique(...a),
      findFirst: (...a: unknown[]) => mockUserFindFirst(...a),
    },
    auditLog: { create: (...a: unknown[]) => mockAuditCreate(...a) },
    $transaction: jest.fn(),
  },
}));

jest.mock('@/services/athlete-first-access-link.logic', () => ({
  issueAthleteFirstAccessLink: (...a: unknown[]) => mockIssueLink(...a),
}));

describe('issueDependentFirstAccessLink', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuditCreate.mockResolvedValue({});
  });

  it('bloqueia com 409 anti-takeover se o e-mail informado já pertence a outro usuário', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p-1', name: 'Junior', cpf: null, email: null, userId: null, createdByUserId: 'g-1', guardianGate: 'LIBERADO', user: null,
    });
    mockGuardianLinkFindFirst.mockResolvedValue({ id: 'gl-1' });
    mockUserFindUnique.mockResolvedValue({ id: 'victim-user' });

    await expect(issueDependentFirstAccessLink({
      actorUserId: 'g-1', playerId: 'p-1', requestedEmail: 'vitima@clube.com',
    })).rejects.toMatchObject({ status: 409, code: 'EMAIL_ALREADY_IN_USE' });
  });

  it('reemite link de primeiro acesso quando conta já existe e mustChangePassword é true', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p-1', name: 'Junior', cpf: null, email: 'jr@test.com', userId: 'u-jr', createdByUserId: 'g-1', guardianGate: 'LIBERADO',
      user: { id: 'u-jr', email: 'jr@test.com', mustChangePassword: true },
    });
    mockGuardianLinkFindFirst.mockResolvedValue({ id: 'gl-1' });
    mockIssueLink.mockResolvedValue({ token: 'tok-123', expiresAt: new Date('2027-01-06T00:00:00.000Z') });

    const res = await issueDependentFirstAccessLink({ actorUserId: 'g-1', playerId: 'p-1' });
    expect(res.token).toBe('tok-123');
    expect(res.identifier).toBe('jr@test.com');
    expect(mockIssueLink).toHaveBeenCalledTimes(1);
  });

  it('retorna 409 ACCOUNT_ALREADY_ACTIVE quando dependente já definiu senha própria', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p-1', name: 'Junior', cpf: null, email: 'jr@test.com', userId: 'u-jr', createdByUserId: 'g-1', guardianGate: 'LIBERADO',
      user: { id: 'u-jr', email: 'jr@test.com', mustChangePassword: false },
    });
    mockGuardianLinkFindFirst.mockResolvedValue({ id: 'gl-1' });

    await expect(issueDependentFirstAccessLink({ actorUserId: 'g-1', playerId: 'p-1' }))
      .rejects.toMatchObject({ status: 409, code: 'ACCOUNT_ALREADY_ACTIVE' });
  });
});
