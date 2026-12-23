import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { getTermsVersionSpec } from '@/core/legal/terms-catalog';
import { validateGuardianCrossCheck, resolveGuardianUser, checkGuardianActiveAccount } from './accept-validation.logic';
import { runAcceptGuardianInviteTx } from './accept-tx.logic';

const AcceptSchema = z.object({
  guardianName: z.string().min(2).max(100).optional(),
  guardianCpf: z.string().optional(),
  relationship: z.string().min(2).max(50),
  purposes: z
    .array(z.enum(['DATA', 'BROADCAST', 'POOL_VISIBILITY', 'STATS']))
    .min(1)
    .refine((arr) => arr.includes('DATA'), 'O consentimento DATA é obrigatório'),
  declaration: z.literal(true, { message: 'A declaração de responsabilidade legal é obrigatória.' }),
  termsVersion: z.string().optional(),
  contentHash: z.string().optional(),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const sessionUser = await getAccessUserFromRequest(request);
  const body = await request.json().catch(() => ({}));

  if (!sessionUser && !body.guardianCpf) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Faça login ou informe seu CPF para confirmar.' }, { status: 401 });
  }

  const { token } = await params;
  const tokenHash = createHash('sha256').update(token).digest('hex');

  const invite = await prisma.guardianInvite.findUnique({
    where: { tokenHash },
    include: { player: { select: { id: true, userId: true, name: true } } },
  });
  if (!invite || invite.revokedAt || invite.usedAt) {
    return NextResponse.json({ error: 'INVALID_INVITE', message: 'Convite inválido ou expirado.' }, { status: 404 });
  }
  if (new Date() > invite.expiresAt) {
    return NextResponse.json({ error: 'EXPIRED_INVITE', message: 'Este convite expirou.' }, { status: 410 });
  }
  if (sessionUser && invite.player.userId === sessionUser.id) {
    return NextResponse.json({ error: 'SELF_GUARDIAN_PROHIBITED', message: 'O atleta não pode ser seu próprio responsável.' }, { status: 403 });
  }

  const activeLink = await prisma.guardianLink.findFirst({
    where: { playerId: invite.playerId, status: 'ACTIVE', revokedAt: null },
  });
  if (activeLink) return NextResponse.json({ error: 'MONOTUTELA_CONFLICT', message: 'O atleta já possui um responsável legal ativo.' }, { status: 409 });

  const parsed = AcceptSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Dados inválidos.', details: parsed.error.flatten() }, { status: 400 });

  const { guardianName, guardianCpf, relationship, purposes } = parsed.data;
  const spec = getTermsVersionSpec('RESPONSAVEL');
  const crossCheck = validateGuardianCrossCheck(invite, guardianCpf);
  if (!crossCheck.ok) return NextResponse.json({ error: crossCheck.error, message: crossCheck.message }, { status: 422 });

  const targetCpf = crossCheck.cleanedCpf || (invite.preGuardianCpf ? invite.preGuardianCpf.replace(/\D/g, '') : null);
  const targetName = guardianName || invite.preGuardianName || 'Responsável Legal';
  const user = await resolveGuardianUser(sessionUser, targetName, targetCpf);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Identificação necessária.' }, { status: 401 });
  if (invite.player.userId === user.id) {
    return NextResponse.json({ error: 'SELF_GUARDIAN_PROHIBITED', message: 'O atleta não pode ser seu próprio responsável.' }, { status: 403 });
  }

  const txResult = await runAcceptGuardianInviteTx({
    inviteId: invite.id,
    playerId: invite.playerId,
    userId: user.id,
    relationship,
    purposes,
    termsVersion: spec.version,
    contentHash: spec.contentHash,
    guardianName,
    cleanedCpf: crossCheck.cleanedCpf,
    ipHash: hashIp(extractClientIp(request)),
    userAgent: request.headers.get('user-agent') ?? null,
    verificationLevel: crossCheck.isPreValidated ? 'N2_PRE_VALIDADO' : 'N1_CONVITE',
    now: new Date(),
  });
  if (!txResult.ok) {
    return NextResponse.json({ error: txResult.error, message: txResult.message }, { status: 409 });
  }

  const alreadyHasActiveAccount = await checkGuardianActiveAccount(user.id);
  return NextResponse.json({
    ok: true,
    alreadyHasActiveAccount,
    message: 'Vínculo de tutela e autorizações confirmadas com sucesso.',
  });
}
