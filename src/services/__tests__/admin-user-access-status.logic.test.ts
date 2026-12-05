import { deriveAdminUserAccessStatus } from '../admin-user-access-status.logic';

describe('deriveAdminUserAccessStatus', () => {
  it('marca USER_INACTIVE quando isActive é false', () => {
    const res = deriveAdminUserAccessStatus({ isActive: false });
    expect(res.accessStatus).toBe('USER_INACTIVE');
  });

  it('marca CLUB_CLOSED_BLOCKED para gestor/treinador exclusivo de clube encerrado', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ctId: 'ct-1', ct: { name: 'Clube2', status: 'SUSPENDED', closureStatus: 'APPROVED' } }],
    });
    expect(res.accessStatus).toBe('CLUB_CLOSED_BLOCKED');
    expect(res.accessStatusDetail).toContain('Clube2');
  });

  it('marca CLUB_CLOSED_PERSONAL_KEPT para atleta cujo clube foi encerrado', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      athleteProfile: { id: 'p-1', playerCts: [{ status: 'ACTIVE', ct: { name: 'Clube2', status: 'SUSPENDED', closureStatus: 'APPROVED' } }] },
    });
    expect(res.accessStatus).toBe('CLUB_CLOSED_PERSONAL_KEPT');
  });

  it('marca COACH_CANCELED_PERSONAL_KEPT para atleta de treinador particular cancelado', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      athleteProfile: {
        id: 'p-1',
        coachAthleteLinks: [{ coach: { name: 'Carlos', isActive: true, subscriptions: [{ status: 'CANCELED', rescissionReason: null }] } }],
      },
    });
    expect(res.accessStatus).toBe('COACH_CANCELED_PERSONAL_KEPT');
  });

  it('marca CLUB_CLOSED_BLOCKED para gestor/treinador com athleteProfile no mesmo clube encerrado', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId: 'ct-1', ct: { name: 'Clube2', status: 'SUSPENDED', closureStatus: 'APPROVED' } }],
      athleteProfile: { id: 'p-1', playerCts: [{ status: 'ACTIVE', ct: { name: 'Clube2', status: 'SUSPENDED', closureStatus: 'APPROVED' } }] },
    });
    expect(res.accessStatus).toBe('CLUB_CLOSED_BLOCKED');
  });

  it('marca CLUB_SUSPENDED_BLOCKED para atleta de clube suspenso (sem closureStatus APPROVED)', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      athleteProfile: { id: 'p-1', playerCts: [{ status: 'ACTIVE', ct: { name: 'Clube2', status: 'SUSPENDED', closureStatus: 'NONE' } }] },
    });
    expect(res.accessStatus).toBe('CLUB_SUSPENDED_BLOCKED');
  });

  it('marca ACTIVE para usuário regular sem bloqueios ou inadimplência', () => {
    const res = deriveAdminUserAccessStatus({
      isActive: true,
      subscriptions: [{ status: 'ACTIVE' }],
    });
    expect(res.accessStatus).toBe('ACTIVE');
  });
});
