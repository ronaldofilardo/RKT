import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { hasAcceptedLayer1Terms, recordLayer1TermsAcceptance } from '@/services/terms-layer1.service';
import { validateInviteActivation } from './activate-validation.logic';

const ActivateSchema = z.object({
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres.'),
  accessMode: z.enum(['BASIC', 'RESPONSAVEL_PRO', 'FAMILY', 'SPECTATOR']).default('BASIC'),
  acceptTerms: z.boolean().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const tokenHash = createHash('sha256').update(token).digest('hex');

  const invite = await prisma.guardianInvite.findUnique({
    where: { tokenHash },
    include: {
      guardianUser: { select: { id: true, name: true, cpf: true, passwordHash: true } },
    },
  });

  let guardianUser = invite?.guardianUser ?? null;
  if (invite && !guardianUser && invite.preGuardianCpf) {
    guardianUser = await prisma.user.findUnique({
      where: { cpf: invite.preGuardianCpf.replace(/\D/g, '') },
      select: { id: true, name: true, cpf: true, passwordHash: true },
    });
  }

  const check = validateInviteActivation(invite, guardianUser);
  if (!check.ok) {
    return NextResponse.json({ error: check.error, message: check.message }, { status: check.status });
  }
  const activeInvite = invite!;
  const targetUser = guardianUser!;

  const body = await request.json().catch(() => ({}));
  const parsed = ActivateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
  }

  const { password, accessMode, acceptTerms } = parsed.data;
  const ipHash = hashIp(extractClientIp(request));
  const userAgent = request.headers.get('user-agent') ?? null;

  const alreadyAccepted = await hasAcceptedLayer1Terms(targetUser.id).catch(() => false);
  if (!alreadyAccepted && acceptTerms !== true) {
    return NextResponse.json(
      { error: 'TERMS_REQUIRED', message: 'É obrigatório aceitar os Termos de Uso e a Política de Privacidade.' },
      { status: 400 },
    );
  }
  if (!alreadyAccepted) {
    await recordLayer1TermsAcceptance({ userId: targetUser.id, origin: 'INVITE', ipHash, userAgent });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const canOperate = accessMode !== 'BASIC';

  await prisma.user.update({
    where: { id: targetUser.id },
    data: { passwordHash, canOperate, mustChangePassword: false },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: targetUser.id,
      action: 'GUARDIAN_ACCOUNT_ACTIVATED',
      resourceType: 'User',
      resourceId: targetUser.id,
      meta: { accessMode, canOperate, inviteId: activeInvite.id },
      ipHash,
    },
  });

  return NextResponse.json({
    ok: true,
    accessMode,
    canOperate,
    message: 'Conta ativada com sucesso. Você já pode fazer login no sistema.',
  });
}
