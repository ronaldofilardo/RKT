export function buildCtContextId(ctId: string, role: string): string {
  return `${ctId}::${role}`;
}

export function findContextOption<T extends { id: string; ctId?: string | null }>(
  available: readonly T[],
  rawId: string | null | undefined,
): T | undefined {
  if (!rawId) return undefined;
  return available.find((c) => c.id === rawId) ?? available.find((c) => c.ctId === rawId);
}

export function extractSessionContextId(
  option: { id: string; type: string; ctId?: string | null } | undefined,
): string | null {
  if (!option) return null;
  if (option.type === 'CT') return option.ctId ?? option.id.split('::')[0];
  if (option.id === 'ATLETA_PESSOAL') return 'PARTICULAR';
  return option.id;
}
