import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readPrismaError } from '@/services/admin-service-prisma-error.logic';

export const UserPatchSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  email: z.string().email('E-mail inválido').optional(),
  cpf: z.string().min(11, 'CPF inválido'),
  isActive: z.boolean().optional(),
  canOperate: z.boolean().optional(),
  version: z.number().int().nonnegative().optional(),
});

function hasTargetField(target: unknown, field: string): boolean {
  if (Array.isArray(target)) return target.includes(field);
  if (typeof target === 'string') return target.includes(field);
  return false;
}

/** Mapeia Prisma P2002 para 409 CONFLICT com mensagem específica por campo único. */
export function resolveUserPatchConflict(error: unknown): NextResponse | null {
  const { code, target } = readPrismaError(error);
  if (code !== 'P2002') return null;

  if (hasTargetField(target, 'cpf')) {
    return NextResponse.json(
      { error: 'CONFLICT', message: 'CPF já cadastrado para outro usuário' },
      { status: 409 },
    );
  }
  if (hasTargetField(target, 'email')) {
    return NextResponse.json(
      { error: 'CONFLICT', message: 'E-mail já cadastrado para outro usuário' },
      { status: 409 },
    );
  }
  return NextResponse.json(
    { error: 'CONFLICT', message: 'Dados já cadastrados para outro usuário' },
    { status: 409 },
  );
}
