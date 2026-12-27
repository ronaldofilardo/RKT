import { findClubRemovalNotice } from '../club-removal-notice.logic';

const mockMembershipCount = jest.fn();
const mockPlayerCtCount = jest.fn();
const mockSubscriptionCount = jest.fn();
const mockMembershipFindFirst = jest.fn();
const mockPlayerCtFindFirst = jest.fn();
const mockPlayerFindFirst = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { count: (...a: unknown[]) => mockMembershipCount(...a), findFirst: (...a: unknown[]) => mockMembershipFindFirst(...a) },
    playerCT: { count: (...a: unknown[]) => mockPlayerCtCount(...a), findFirst: (...a: unknown[]) => mockPlayerCtFindFirst(...a) },
    subscription: { count: (...a: unknown[]) => mockSubscriptionCount(...a) },
    player: { findFirst: (...a: unknown[]) => mockPlayerFindFirst(...a) },
  },
}));

describe('findClubRemovalNotice', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  beforeEach(() => {
    jest.clearAllMocks();
    mockMembershipCount.mockResolvedValue(0);
    mockPlayerCtCount.mockResolvedValue(0);
    mockSubscriptionCount.mockResolvedValue(0);
    mockMembershipFindFirst.mockResolvedValue(null);
    mockPlayerCtFindFirst.mockResolvedValue(null);
    mockPlayerFindFirst.mockResolvedValue(null);
  });

  it('retorna null quando há outro vínculo ou assinatura ativa', async () => {
    mockPlayerCtCount.mockResolvedValue(1);
    expect(await findClubRemovalNotice('u-1', now)).toBeNull();
  });

  it('retorna REMOVED_BY_GESTOR para treinador desligado pelo gestor', async () => {
    mockMembershipFindFirst.mockResolvedValue({
      endedAt: now,
      endedReason: 'GESTOR_REMOVED',
      ct: { name: 'Academia Central' },
    });
    expect(await findClubRemovalNotice('u-1', now)).toEqual({
      notice: 'REMOVED_BY_GESTOR',
      role: 'COACH',
      ctName: 'Academia Central',
      endedAt: now.toISOString(),
      isMinor: false,
    });
  });

  it('retorna UNLINKED_APPROVED quando saída foi SELF_UNLINK', async () => {
    mockPlayerCtFindFirst.mockResolvedValueOnce({
      endedAt: now,
      endedReason: 'SELF_UNLINK',
      ct: { name: 'Academia Central' },
    });
    expect(await findClubRemovalNotice('u-1', now)).toEqual({
      notice: 'UNLINKED_APPROVED',
      role: 'ATHLETE',
      ctName: 'Academia Central',
      endedAt: now.toISOString(),
      isMinor: false,
    });
  });

  it('retorna UNLINKED_AUTO_APPROVED para responsável cujo dependente saiu por SLA', async () => {
    mockPlayerCtFindFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        endedAt: now,
        endedReason: 'AUTO_APPROVED',
        ct: { name: 'Academia Norte' },
      });
    expect(await findClubRemovalNotice('u-parent', now)).toEqual({
      notice: 'UNLINKED_AUTO_APPROVED',
      role: 'GUARDIAN',
      ctName: 'Academia Norte',
      endedAt: now.toISOString(),
      isMinor: false,
    });
  });

  it('marca isMinor true quando atleta menor é desligado pelo gestor', async () => {
    mockPlayerCtFindFirst.mockResolvedValue({
      endedAt: now,
      endedReason: 'GESTOR_REMOVED',
      ct: { name: 'Academia Jr' },
    });
    mockPlayerFindFirst.mockResolvedValue({ birthDate: new Date('2012-06-01T00:00:00.000Z') });
    expect(await findClubRemovalNotice('u-2', now)).toEqual(
      expect.objectContaining({ role: 'ATHLETE', isMinor: true, ctName: 'Academia Jr' }),
    );
  });
});
