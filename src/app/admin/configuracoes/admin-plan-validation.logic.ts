import { parseBrlCurrency } from '@/lib/validators/postel';

export function validatePlanPrice(raw: string, required: boolean): string | null {
  if (!raw.trim()) return required ? 'Informe o valor' : null;
  const parsed = parseBrlCurrency(raw);
  if (parsed === null || parsed < 0) return 'Informe um valor válido (ex: 49,90)';
  return null;
}

export function validateOptionalQuota(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return /^\d+$/.test(trimmed) ? null : 'Informe um número inteiro >= 0';
}

export function validatePoolMinAthletes(raw: string): string | null {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 10) return 'Mínimo legal: 10 atletas (LGPD / ECA Digital).';
  return null;
}

export function validatePoolMinGames(raw: string): string | null {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 1) return 'Informe ao menos 1 jogo';
  return null;
}

export function validateAdminPlanForm(fields: {
  monthlyPrice: string;
  yearlyPrice: string;
  extraAthletePrice: string;
  quotaAthletes: string;
  quotaCoaches: string;
  poolMinGames: string;
  poolMinAthletes: string;
}): string | null {
  const checks = [
    validatePlanPrice(fields.monthlyPrice, true),
    validatePlanPrice(fields.yearlyPrice, true),
    validatePlanPrice(fields.extraAthletePrice, false),
    validateOptionalQuota(fields.quotaAthletes),
    validateOptionalQuota(fields.quotaCoaches),
    validatePoolMinGames(fields.poolMinGames),
    validatePoolMinAthletes(fields.poolMinAthletes),
  ];
  return checks.find(Boolean) ?? null;
}
