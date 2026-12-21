import { prisma } from '@/lib/prisma';
import { cleanCpf, isValidCpf } from '@/core/athlete/cpf';
import { ApiError } from '@/lib/errors';

function isUsableCpf(cpf: string | null): cpf is string {
  return Boolean(cpf && !cpf.startsWith('PLACEHOLDER_') && isValidCpf(cpf));
}

export async function resolveValidUserCpf(
  userId: string,
  currentCpf: string | null,
  inputCpf?: string,
): Promise<string> {
  if (isUsableCpf(currentCpf)) return cleanCpf(currentCpf);

  const trimmed = inputCpf?.trim();
  if (!trimmed) {
    throw new ApiError(
      'CPF_REQUIRED',
      { code: 'CPF_REQUIRED' },
      400,
      'Informe um CPF válido para emissão da cobrança.',
    );
  }

  if (!isValidCpf(trimmed)) {
    throw new ApiError(
      'INVALID_CPF',
      { code: 'INVALID_CPF' },
      400,
      'CPF inválido. Confira os dígitos digitados.',
    );
  }

  const cleaned = cleanCpf(trimmed);
  const existing = await prisma.user.findUnique({
    where: { cpf: cleaned },
    select: { id: true },
  });
  if (existing && existing.id !== userId) {
    throw new ApiError('CONFLICT', { code: 'CONFLICT' }, 409, 'CPF já cadastrado em outra conta.');
  }

  await prisma.user.update({ where: { id: userId }, data: { cpf: cleaned } });
  return cleaned;
}
