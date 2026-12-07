export function buildResetLink(origin: string, token: string): string {
  return `${origin}/trocar-senha?token=${token}`;
}

export const FALLBACK_EXPIRY_TEXT = 'Este link expira em 7 dias.';

/** Formata o prazo do link como "Este link expira em <prazo> (válido até DD/MM/AAAA às HH:mm)". */
export function formatLinkExpiry(expiresAt?: string, durationLabel = '7 dias'): string {
  if (!expiresAt) return `Este link expira em ${durationLabel}.`;

  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return `Este link expira em ${durationLabel}.`;

  const day = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `Este link expira em ${durationLabel} (válido até ${day} às ${time})`;
}
