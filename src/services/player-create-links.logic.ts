import { prisma } from '@/lib/prisma';
import { randomBytes, createHash } from 'crypto';
import { isMinor } from '@/core/access/age';
import { logger } from '@/lib/logger';
import { ensureAthleteUserAccount } from './athlete-provision.logic';

export interface HandlePlayerPostCreateInput {
  player: { id: string; name: string; birthDate: Date | null; cpf?: string | null; cpfHash?: string | null; userId?: string | null; athleteCode?: string | null; email?: string | null };
  myClub?: boolean | null; isAvulso?: boolean | null; ctId?: string | null; createdByUserId?: string | null;
  actorProfile?: 'ATLETA' | 'GESTOR' | 'TREINADOR' | null;
  guardianName?: string | null; guardianCpf?: string | null; guardianPhone?: string | null; guardianContact?: string | null; explicitCpf?: string | null;
}

async function tryCreateMinorGuardianInvite(input: HandlePlayerPostCreateInput): Promise<void> {
  if (!input.ctId || !isMinor(input.player.birthDate, new Date()) || (!input.guardianName && !input.guardianCpf)) return;
  try {
    const gCpf = input.guardianCpf ? input.guardianCpf.replace(/\D/g, '') : null;
    const noticeToken = randomBytes(24).toString('base64url');
    await prisma.guardianInvite.create({
      data: {
        playerId: input.player.id, ctId: input.ctId, createdByUserId: input.createdByUserId || input.player.id,
        createdByKind: input.actorProfile === 'GESTOR' ? 'GESTOR' : 'MENOR',
        preGuardianName: input.guardianName ?? null, preGuardianCpf: gCpf,
        preGuardianCpfHash: gCpf ? createHash('sha256').update(gCpf).digest('hex') : null,
        preGuardianPhone: input.guardianPhone ?? null, preGuardianContact: input.guardianContact ?? null,
        tokenHash: createHash('sha256').update(noticeToken).digest('hex'),
        codeHash: createHash('sha256').update(Math.floor(100000 + Math.random() * 900000).toString()).digest('hex'),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
  } catch {}
}

async function upsertPostCreateClubLinks(input: HandlePlayerPostCreateInput): Promise<void> {
  if (!input.myClub || !input.actorProfile) return;
  if (input.ctId) {
    const status = input.actorProfile === 'ATLETA' ? 'PENDING' : 'ACTIVE';
    await prisma.playerCT.upsert({
      where: { playerId_ctId: { playerId: input.player.id, ctId: input.ctId } },
      create: { playerId: input.player.id, ctId: input.ctId, status },
      update: {},
    });
  }
  if (input.actorProfile === 'TREINADOR' && input.createdByUserId) {
    await prisma.coachAthleteLink.upsert({
      where: { coachUserId_playerId: { coachUserId: input.createdByUserId, playerId: input.player.id } },
      create: { coachUserId: input.createdByUserId, playerId: input.player.id, status: 'ACTIVE' },
      update: {},
    });
  }
}

export async function handlePlayerPostCreate(input: HandlePlayerPostCreateInput) {
  if (input.isAvulso) return;
  if (input.actorProfile === 'GESTOR' || input.actorProfile === 'TREINADOR') {
    try {
      // LGPD ADR-0010: prioriza CPF explícito; Player.cpf é fallback transitório.
      await ensureAthleteUserAccount({
        playerId: input.player.id, name: input.player.name, birthDate: input.player.birthDate,
        cpf: input.explicitCpf ?? input.player.cpf, email: input.player.email, athleteCode: input.player.athleteCode, ctId: input.ctId,
      });
    } catch (err) {
      logger.warn('[PLAYER POST CREATE] Falha ao provisionar conta de acesso:', err);
    }
  }
  await tryCreateMinorGuardianInvite(input);
  await upsertPostCreateClubLinks(input);
}
