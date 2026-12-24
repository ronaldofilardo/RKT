import type { PrismaClient } from '@prisma/client';
import { assertCreateMatchEcaGuards } from '../match-create-eca-guard.logic';

const NOW = new Date('2026-06-01T12:00:00Z');
const MINOR = { id: 'p-minor', name: 'Kid', birthDate: new Date('2012-01-01'), identityStatus: 'CONFIRMED', guardianGate: 'LIBERADO' };
const PENDING_GATE = { id: 'p-pend', name: 'Pend', birthDate: new Date('2000-01-01'), identityStatus: 'PROVISIONAL', guardianGate: 'AGUARDANDO_RESPONSAVEL' };
const AVULSO = { id: 'p-av', name: 'Avulso', birthDate: null, identityStatus: 'PROVISIONAL', guardianGate: 'LIBERADO_MAIOR' };

function makeClient(players: unknown[], consents: unknown[] = []) {
  return {
    player: { findMany: jest.fn().mockResolvedValue(players) },
    consentRecord: { findMany: jest.fn().mockResolvedValue(consents) },
  } as unknown as PrismaClient;
}

describe('assertCreateMatchEcaGuards', () => {
  it('permite partida PRIVATE sem consultar consentimentos', async () => {
    const client = makeClient([MINOR]);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'PRIVATE', playerIds: ['p-minor'], now: NOW })).resolves.toBeUndefined();
    expect(client.player.findMany).not.toHaveBeenCalled();
  });

  it('bloqueia menor sem BROADCAST em PUBLIC mesmo com guardianGate LIBERADO', async () => {
    const client = makeClient([MINOR], []);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'PUBLIC', playerIds: ['p-minor'], now: NOW })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED', status: 403 });
  });

  it('bloqueia menor sem BROADCAST em CIRCLE', async () => {
    const client = makeClient([MINOR], []);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'CIRCLE', playerIds: ['p-minor'], now: NOW })).rejects.toMatchObject({ code: 'MINOR_BROADCAST_NOT_CONSENTED', status: 403 });
  });

  it('permite menor com BROADCAST ativo em PUBLIC e CIRCLE', async () => {
    const client = makeClient([MINOR], [{ playerId: 'p-minor' }]);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'PUBLIC', playerIds: ['p-minor'], now: NOW })).resolves.toBeUndefined();
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'CIRCLE', playerIds: ['p-minor'], now: NOW })).resolves.toBeUndefined();
  });

  it('trata guardianGate AGUARDANDO_RESPONSAVEL como protegido', async () => {
    const client = makeClient([PENDING_GATE], []);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'PUBLIC', playerIds: ['p-pend'], now: NOW })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED', status: 403 });
  });

  it('bloqueia atleta avulso em PUBLIC e permite em CIRCLE', async () => {
    const client = makeClient([AVULSO], []);
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'PUBLIC', playerIds: ['p-av'], now: NOW })).rejects.toMatchObject({ code: 'AVULSO_CANNOT_BE_PUBLIC', status: 403 });
    await expect(assertCreateMatchEcaGuards(client, { visibility: 'CIRCLE', playerIds: ['p-av'], now: NOW })).resolves.toBeUndefined();
  });
});
