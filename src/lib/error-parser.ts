import { ERROR_CODES_PT, sanitizeTechnicalMessage } from './error-messages.constants';

function extractFieldError(details: unknown): string | null {
  if (!details || typeof details !== 'object') return null;
  const fieldErrors = (details as Record<string, unknown>).fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== 'object') return null;
  const [field, msgs] = Object.entries(fieldErrors as Record<string, string[]>)[0] ?? [];
  return field && msgs?.[0] ? `${field}: ${msgs[0]}` : null;
}

function resolveCodeMessage(code: unknown): string | null {
  return typeof code === 'string' ? (ERROR_CODES_PT[code] ?? null) : null;
}

function extractObjectErrorMessage(rec: Record<string, unknown>, fallback: string): string | null {
  if (typeof rec.message === 'string' && rec.message !== rec.code && rec.message !== rec.error) {
    return sanitizeTechnicalMessage(rec.message, fallback);
  }
  const nestedData = rec.data && typeof rec.data === 'object' ? (rec.data as Record<string, unknown>) : null;
  if (nestedData && typeof nestedData.message === 'string') {
    return sanitizeTechnicalMessage(nestedData.message, fallback);
  }
  return extractFieldError(rec.details)
    ?? resolveCodeMessage(rec.code)
    ?? resolveCodeMessage(rec.error)
    ?? (typeof rec.error === 'string' && !/^[A-Z0-9_]+$/.test(rec.error) ? sanitizeTechnicalMessage(rec.error, fallback) : null);
}

/**
 * Traduz qualquer resposta/exceção de API em texto claro, acionável e acolhedor em português.
 */
export function extractErrorMessage(
  error: unknown,
  fallback = 'Ocorreu um erro inesperado. Tente novamente.',
): string {
  if (typeof error === 'string') return sanitizeTechnicalMessage(error, fallback);
  if (error instanceof Error) return sanitizeTechnicalMessage(error.message, fallback);
  if (error && typeof error === 'object') {
    return extractObjectErrorMessage(error as Record<string, unknown>, fallback) ?? fallback;
  }
  return fallback;
}
