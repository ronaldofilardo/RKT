/**
 * Retorna o segredo `CPF_HASH_PEPPER`.
 * Em produção, falha explicitamente se a variável estiver ausente/vazia.
 */
export function getCpfHashPepper(): string {
  const pepper = process.env.CPF_HASH_PEPPER;
  if (pepper) return pepper;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CPF_HASH_PEPPER não configurado em produção.');
  }
  return '';
}
