export const ERROR_CODES_PT: Record<string, string> = {
  VALIDATION_ERROR: 'Alguns dados não foram aceitos. Confira o que você digitou e tente novamente.',
  CONFLICT: 'Este e-mail ou CPF já está cadastrado no sistema.',
  NOT_FOUND: 'O registro solicitado não foi encontrado.',
  FORBIDDEN: 'Ação não permitida para o seu perfil de acesso.',
  UNAUTHORIZED: 'Sua sessão terminou por segurança. Entre novamente com seu login e senha.',
  INTERNAL_ERROR: 'Não conseguimos processar esta ação no momento. Nossa equipe foi notificada.',
  INVALID_JSON: 'Os dados enviados ficaram incompletos. Atualize a página e tente novamente.',
  CLUBE_SUSPENSO: 'Este clube está temporariamente suspenso. Fale com o suporte para regularizar.',
  NETWORK_ERROR: 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.',
  SERVICE_UNAVAILABLE: 'O sistema está ocupado no momento. Aguarde alguns segundos e tente novamente.',
  TIMEOUT: 'A resposta demorou mais que o normal. Verifique sua internet e tente de novo.',
  RATE_LIMITED: 'Muitas tentativas seguidas. Aguarde 1 minuto antes de tentar novamente.',
  TRIAL_EXPIRED: 'O período gratuito terminou. Escolha um plano para continuar cadastrando.',
  MINOR_REQUIRES_GUARDIAN: 'Para atletas menores de 18 anos, o responsável legal deve fazer a autorização primeiro.',
  MONOTUTELA_CONFLICT: 'Este menor já possui um responsável legal ativo vinculado na plataforma.',
  SESSION_REVOKED: 'Sua sessão foi encerrada em outro acesso. Entre novamente para continuar.',
};

const TECHNICAL_PATTERNS: ReadonlyArray<{ pattern: RegExp; message: string }> = [
  { pattern: /failed to fetch|networkerror|load failed|econnrefused/i, message: ERROR_CODES_PT.NETWORK_ERROR },
  { pattern: /unexpected token|json\.parse|is not valid json/i, message: ERROR_CODES_PT.INVALID_JSON },
  { pattern: /aborted|timeout|etimedout/i, message: ERROR_CODES_PT.TIMEOUT },
  { pattern: /^(typeerror|referenceerror|syntaxerror):/i, message: ERROR_CODES_PT.INTERNAL_ERROR },
];

export function sanitizeTechnicalMessage(raw: string, fallback: string): string {
  for (const rule of TECHNICAL_PATTERNS) {
    if (rule.pattern.test(raw)) return rule.message;
  }
  return raw.trim() || fallback;
}
