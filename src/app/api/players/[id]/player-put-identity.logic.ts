import { prisma } from '@/lib/prisma';
import { cleanCpf, getCpfLast2 } from '@/core/athlete/cpf';
import { hashCpf } from '@/core/athlete/cpf-hash';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';

interface IdentityUpdateParams {
  /** Conta de acesso ligada ao atleta (null quando o Player não tem User). */
  userId: string | null;
  name?: string;
  cpf?: string;
}

/**
 * Sincroniza nome/CPF do atleta.
 * - Com conta (User): grava no User e não toca nos campos de CPF do Player.
 * - Sem conta: devolve os campos de CPF (texto + hash + 2 dígitos) para o Player.
 */
export async function buildIdentityUpdate({ userId, name, cpf }: IdentityUpdateParams) {
  if (userId) {
    if (name !== undefined) {
      await prisma.user.update({
        where: { id: userId },
        data: { name },
      });
    }
    return {};
  }

  const digits = cpf ? cleanCpf(cpf) : '';
  if (!digits) return {};
  return {
    cpf: digits,
    cpfHash: hashCpf(digits, getCpfHashPepper()),
    cpfLast2: getCpfLast2(digits),
  };
}
