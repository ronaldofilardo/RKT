import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export interface EnsureAthleteUserParams {
  playerId: string; name: string; email?: string | null; cpf?: string | null;
  birthDate?: Date | null; birthYear?: number | null; athleteCode?: string | null; ctId?: string | null;
}

async function findExistingAthleteUser(normalizedCpf: string | null, rawEmail: string | null) {
  if (normalizedCpf && normalizedCpf.length === 11) {
    const byCpf = await prisma.user.findUnique({ where: { cpf: normalizedCpf } });
    if (byCpf) return byCpf;
  }
  return rawEmail ? prisma.user.findUnique({ where: { email: rawEmail } }) : null;
}

function buildTempPassword(birthDate?: Date | null, birthYear?: number | null): string {
  if (birthDate) return birthDate.toISOString().slice(0, 10).replace(/-/g, '');
  return birthYear ? `${birthYear}0101` : 'rkt12345';
}

function buildProvisionCredentials(input: EnsureAthleteUserParams, normalizedCpf: string | null, rawEmail: string | null) {
  const userEmail = rawEmail || (normalizedCpf ? `${normalizedCpf}@local` : `${input.athleteCode || input.playerId}@atleta.rkt`);
  const userCpf = normalizedCpf && normalizedCpf.length === 11 ? normalizedCpf : `PROV_${input.playerId}`;
  return { userEmail, userCpf, tempPassword: buildTempPassword(input.birthDate, input.birthYear) };
}

export async function ensureAthleteUserAccount(input: EnsureAthleteUserParams): Promise<{ userId: string; isNewUser: boolean }> {
  const existingPlayer = await prisma.player.findUnique({ where: { id: input.playerId }, select: { userId: true } });
  if (existingPlayer?.userId) return { userId: existingPlayer.userId, isNewUser: false };

  const normalizedCpf = input.cpf ? input.cpf.replace(/\D/g, '') : null;
  const rawEmail = input.email ? input.email.trim().toLowerCase() : null;
  const existingUser = await findExistingAthleteUser(normalizedCpf, rawEmail);
  if (existingUser) {
    await prisma.player.update({ where: { id: input.playerId }, data: { userId: existingUser.id, identityStatus: 'CONFIRMED' } });
    return { userId: existingUser.id, isNewUser: false };
  }

  const creds = buildProvisionCredentials(input, normalizedCpf, rawEmail);
  const passwordHash = await bcrypt.hash(creds.tempPassword, 10);
  const newUser = await prisma.user.create({
    data: {
      name: input.name, email: creds.userEmail, cpf: creds.userCpf, passwordHash,
      role: 'ANNOTATOR', canOperate: true, mustChangePassword: true,
      tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    select: { id: true },
  });
  await prisma.player.update({ where: { id: input.playerId }, data: { userId: newUser.id, identityStatus: 'CONFIRMED' } });
  return { userId: newUser.id, isNewUser: true };
}
