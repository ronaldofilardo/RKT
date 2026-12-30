export const AUDIT_DOMAINS = [
  'AUTH',
  'TERMS',
  'CONSENT',
  'MATCH',
  'ADMIN',
  'SUPPORT',
  'PRIVACY',
  'AUDIT',
] as const;

export type AuditDomain = (typeof AUDIT_DOMAINS)[number];

export const AUDIT_DOMAIN_ACTIONS: Record<AuditDomain, readonly string[]> = {
  AUTH: [
    'USER_LOGIN',
    'USER_LOGOUT',
    'LOGIN_FAILED',
    'PASSWORD_CHANGED',
    'PASSWORD_RESET',
    'SESSION_REVOKED',
  ],
  TERMS: ['TERMS_ACCEPTED', 'COACH_ECA_TERMS_ACCEPTED'],
  CONSENT: ['GUARDIAN_CONSENT_GRANTED', 'GUARDIAN_CONSENT_REVOKED', 'MINOR_CONSENT_UPDATED'],
  MATCH: [
    'MATCH_CREATED',
    'ANNOTATION_STARTED',
    'ANNOTATION_ENDED',
    'POINT_VOIDED',
    'SCORE_EDITED',
    'MATCH_FINISHED',
    'MATCH_DELETED',
    'COMMENT_DELETED',
    'VISIBILITY_CHANGED',
    'SHARE_LINK_CREATED',
    'SHARE_LINK_REVOKED',
  ],
  ADMIN: [
    'USER_ROLE_UPDATED',
    'USER_DELETED',
    'CT_CREATED',
    'CT_UPDATED',
    'CT_CLOSURE_REQUESTED',
    'BILLING_EXEMPT_UPDATED',
  ],
  SUPPORT: [
    'SUPPORT_PASSWORD_RESET',
    'SUPPORT_SESSION_REVOKED',
    'SUPPORT_VIEWED',
    'BILLING_EXEMPT_GRANTED',
    'BILLING_EXEMPT_REVOKED',
  ],
  PRIVACY: ['DATA_EXPORT_REQUESTED', 'DATA_DELETION_REQUESTED', 'MINOR_EMANCIPATED'],
  AUDIT: ['AUDIT_VIEWED', 'AUDIT_EXPORTED', 'AUDIT_INTEGRITY_CHECKED'],
};

/** Retorna as ações do domínio informado ou `undefined` se nenhum domínio for selecionado. */
export function resolveDomainActions(domain?: AuditDomain): readonly string[] | undefined {
  return domain ? AUDIT_DOMAIN_ACTIONS[domain] : undefined;
}

/** Formata hashes longos (IP/SHA-256) para exibição compacta na central de auditoria. */
export function formatShortHash(value: string | null | undefined, head = 10): string {
  if (!value) return '—';
  return value.length > head ? `${value.slice(0, head)}…` : value;
}
