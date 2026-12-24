import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { formatZodMessage } from '@/lib/api-response.logic';
import { isValidCpf } from '@/lib/validators/cpf.validator';
import { updateCoachPermissions } from '../../coaches-logic';
import { handleCoachStatusPatch } from './coaches-status.logic';

const CoachUpdateSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  cpf: z.string().min(1, 'CPF é obrigatório').refine((v) => isValidCpf(v), 'CPF inválido'),
  birthDate: z.string().optional(),
  email: z.string().email('E-mail inválido'),
});
const CoachPermissionSchema = z.object({ canInsertAthletes: z.boolean() });
const errJson = (status: number, error: string, message: string) => NextResponse.json({ error, message }, { status });

async function patchPermission(ctId: string, id: string, body: unknown): Promise<NextResponse> {
  const parsed = CoachPermissionSchema.safeParse(body);
  if (!parsed.success) return errJson(400, 'VALIDATION_ERROR', 'Payload inválido');
  const target = await prisma.membership.findFirst({ where: { OR: [{ id }, { userId: id }], ctId, kind: 'TREINADOR' }, select: { id: true } });
  if (!target) return errJson(404, 'NOT_FOUND', 'Treinador não encontrado no clube');
  await updateCoachPermissions(target.id, { canInsertAthletes: parsed.data.canInsertAthletes });
  return NextResponse.json({ ok: true }, { status: 200 });
}

async function guardCoachIdentityConflict(params: {
  userId: string; ctId: string; currentEmail: string | null; currentCpf: string | null;
  mustChangePassword: boolean | null; nextCpf: string; nextEmail: string;
}): Promise<NextResponse | null> {
  const changed = params.nextEmail !== (params.currentEmail ?? '').toLowerCase()
    || params.nextCpf !== (params.currentCpf ?? '').replace(/\D/g, '');
  if (changed) {
    if (params.mustChangePassword === false) return errJson(403, 'FORBIDDEN', 'Não é permitido alterar e-mail ou CPF de treinador com conta ativa.');
    const otherCt = await prisma.membership.findFirst({ where: { userId: params.userId, status: 'ACTIVE', ctId: { not: params.ctId } }, select: { id: true } });
    if (otherCt) return errJson(403, 'FORBIDDEN', 'Não é permitido alterar e-mail ou CPF de treinador vinculado a outro clube.');
  }
  const conflict = await prisma.user.findFirst({ where: { id: { not: params.userId }, OR: [{ cpf: params.nextCpf }, { email: params.nextEmail }] }, select: { cpf: true } });
  if (!conflict) return null;
  return errJson(409, 'CONFLICT', conflict.cpf === params.nextCpf ? 'CPF já cadastrado para outro usuário' : 'E-mail já cadastrado para outro usuário');
}

export async function handleCoachPatch(ctId: string, actorUserId: string, id: string, body: unknown): Promise<NextResponse> {
  if (!body || typeof body !== 'object') return errJson(400, 'VALIDATION_ERROR', 'Payload inválido');
  const keys = Object.keys(body);
  if ('canInsertAthletes' in body && keys.length === 1) return patchPermission(ctId, id, body);
  if ('status' in body && keys.length === 1) return handleCoachStatusPatch(ctId, actorUserId, id, body as Record<string, unknown>);

  const parsed = CoachUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() }, { status: 400 });
  }
  const membership = await prisma.membership.findFirst({ where: { OR: [{ id }, { userId: id }], kind: 'TREINADOR', ctId, status: 'ACTIVE' }, include: { user: true } });
  if (!membership?.user) return errJson(404, 'NOT_FOUND', 'Treinador não encontrado no clube');

  const normalizedCpf = parsed.data.cpf.replace(/\D/g, '');
  const normalizedEmail = parsed.data.email.toLowerCase();
  const blocked = await guardCoachIdentityConflict({
    userId: membership.userId, ctId, currentEmail: membership.user.email, currentCpf: membership.user.cpf,
    mustChangePassword: membership.user.mustChangePassword, nextCpf: normalizedCpf, nextEmail: normalizedEmail,
  });
  if (blocked) return blocked;

  await prisma.user.update({ where: { id: membership.userId }, data: { name: parsed.data.name, cpf: normalizedCpf, email: normalizedEmail } });
  await prisma.auditLog.create({
    data: {
      actorUserId, action: 'TREINADOR_DADOS_ATUALIZADOS', resourceType: 'User', resourceId: membership.userId, ctId,
      meta: { name: parsed.data.name, cpfLast2: normalizedCpf.slice(-2), email: normalizedEmail },
    },
  });
  return NextResponse.json({ ok: true }, { status: 200 });
}
