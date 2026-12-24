export function getWinnerInitials(label: string): string {
  const trimmed = label.trim();
  const anonMatch = trimmed.match(/^Atleta\s+(#\w+)$/i);
  if (anonMatch) return anonMatch[1];

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '–';
  if (parts.length >= 2) {
    return parts.map((p) => p[0].toUpperCase()).join('.') + '.';
  }
  return parts[0].slice(0, 3).toUpperCase();
}
