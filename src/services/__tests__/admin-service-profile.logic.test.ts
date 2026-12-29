import {
  deriveUserProfile,
  deriveUserClub,
  formatAdminUser,
} from '../admin-service-profile.logic';

describe('admin-service-profile.logic', () => {
  it('identifica Administrador do Sistema', () => {
    const admin = {
      id: '1',
      name: 'Administrador do Sistema',
      email: 'admin@rkt.com',
      cpf: '87545772920',
      role: 'ADMIN',
      club: 'Administração Geral',
      isActive: true,
      createdAt: new Date(),
    };
    expect(deriveUserProfile(admin)).toBe('ADMIN');
    expect(deriveUserClub(admin)).toBe('Administração Geral');
  });

  it('identifica Responsável/gestor de clube', () => {
    const gestor = {
      id: '2',
      name: 'Eduardo',
      email: 'eduardo@rkt.com',
      cpf: '53051173991',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      memberships: [
        {
          kind: 'GESTOR',
          status: 'ACTIVE',
          ct: { name: 'TENNIS' },
        },
      ],
    };
    expect(deriveUserProfile(gestor)).toBe('Responsavel/gestor de clube');
    expect(deriveUserClub(gestor)).toBe('TENNIS');
  });

  it('identifica Suporte da plataforma', () => {
    const suporte = {
      id: '3',
      name: 'Suporte RKT',
      email: 'suporte@rkt.com',
      cpf: '00000000000',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      memberships: [
        {
          kind: 'PLATAFORMA',
          preset: 'SUPORTE',
          status: 'ACTIVE',
        },
      ],
    };
    expect(deriveUserProfile(suporte)).toBe('Suporte');
    expect(deriveUserClub(suporte)).toBe('-');
  });

  it('identifica atleta vinculado como vinculado', () => {
    const atletaClube = {
      id: '4',
      name: 'Peterson',
      email: 'roeoe@rkt.com',
      cpf: '12345679801',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      athleteProfile: {
        id: 'p1',
        playerCts: [
          {
            status: 'ACTIVE',
            ct: { name: 'TENNIS' },
          },
        ],
      },
    };
    expect(deriveUserProfile(atletaClube)).toBe('vinculado');
    expect(deriveUserClub(atletaClube)).toBe('TENNIS');
  });

  it('identifica Atleta independente (conta sem clube)', () => {
    const atletaIndependente = {
      id: '5',
      name: 'Atleta de Teste',
      email: 'atleta@rkt.com',
      cpf: '12345678901',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      athleteProfile: {
        id: 'p2',
        playerCts: [],
      },
    };
    expect(deriveUserProfile(atletaIndependente)).toBe('Atleta independente');
    expect(deriveUserClub(atletaIndependente)).toBe('-');
  });

  it('identifica Treinador de clube e Treinador particular', () => {
    const coachCt = {
      id: '6',
      name: 'Treinador Clube',
      email: 'coach@rkt.com',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE', ct: { name: 'TENNIS' } }],
    };
    expect(deriveUserProfile(coachCt)).toBe('Treinador de clube');
    expect(deriveUserClub(coachCt)).toBe('TENNIS');

    const coachParticular = {
      id: '7',
      name: 'Treinador Particular',
      email: 'coach2@rkt.com',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date(),
      memberships: [{ kind: 'TREINADOR', status: 'ACTIVE' }],
    };
    expect(deriveUserProfile(coachParticular)).toBe('Treinador particular');
    expect(deriveUserClub(coachParticular)).toBe('-');
  });

  it('formata objeto completo para exibição no admin', () => {
    const formatted = formatAdminUser({
      id: 'u1',
      name: 'Peterson',
      email: 'roeoe@rkt.com',
      cpf: '12345679801',
      role: 'ANNOTATOR',
      isActive: true,
      createdAt: new Date('2026-10-27T10:00:00Z'),
      athleteProfile: {
        id: 'p1',
        playerCts: [{ status: 'ACTIVE', ct: { name: 'TENNIS' } }],
      },
    });
    expect(formatted).toEqual({
      id: 'u1',
      name: 'Peterson',
      email: 'roeoe@rkt.com',
      cpf: '12345679801',
      role: 'ANNOTATOR',
      profile: 'vinculado',
      club: 'TENNIS',
      isActive: true,
      billingExempt: false,
      isGuardian: false,
      hasParticularCoach: false,
      accessStatus: 'ACTIVE',
      accessStatusDetail: null,
      createdAt: '2026-10-27T10:00:00.000Z',
    });
  });
});

