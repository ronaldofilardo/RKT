import { ERROR_CODES_PT, sanitizeTechnicalMessage } from './error-messages.constants';

function extractFieldError(details: unknown): string | null {
  if (!details || typeof details !== 'object') return null;
  const fieldErrors = (details as Record<string, unknown>).fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== 'object') return null;
  const [field, msgs] = Object.entries(fieldErrors as Record<string, string[]>)[0] ?? [];
  return field && msgs?.[0] ? `${field}: ${msgs[0]}` : null;
}

function resolveCodeMessage(code: unknown): string | null {
  if (typeof code !== 'string') return null;
  return ERROR_CODES_PT[code] ?? null;
}

/**
 * Traduz qualquer resposta/exceção de API em texto claro, acionável e acolhedor em português.
 * Puro: sem efeitos colaterais, < 100 linhas (R-03).
 */
export function extractErrorMessage(
  error: unknown,
  fallback = 'Ocorreu um erro inesperado. Tente novamente.',
): string {
  if (typeof error === 'string') return sanitizeTechnicalMessage(error, fallback);

  if (error instanceof Error) {
    return sanitizeTechnicalMessage(error.message, fallback);
  }

  if (error && typeof error === 'object') {
    const rec = error as Record<string, unknown>;
    const nestedData = rec.data && typeof rec.data === 'object' ? (rec.data as Record<string, unknown>) : null;

    if (typeof rec.message === 'string' && rec.message !== rec.code && rec.message !== rec.error) {
      return sanitizeTechnicalMessage(rec.message, fallback);
    }

    if (nestedData && typeof nestedData.message === 'string') {
      return sanitizeTechnicalMessage(nestedData.message, fallback);
    }

    const fieldMsg = extractFieldError(rec.details);
    if (fieldMsg) return fieldMsg;

    const byCode = resolveCodeMessage(rec.code) ?? resolveCodeMessage(rec.error);
    if (byCode) return byCode;

    if (typeof rec.error === 'string' && !/^[A-Z0-9_]+$/.test(rec.error)) {
      return sanitizeTechnicalMessage(rec.error, fallback);
    }
  }

  return fallback;
}
