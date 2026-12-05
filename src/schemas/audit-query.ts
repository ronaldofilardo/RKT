import { z } from 'zod';
import { AUDIT_DOMAINS } from '@/core/audit/audit-catalog';

const isoDateOpt = z
  .string()
  .datetime({ offset: true })
  .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
  .optional();

const termsKindEnum = z.enum(['TERMOS', 'PRIVACIDADE', 'RESPONSAVEL', 'TREINADOR_ECA']);

const baseAuditQuerySchema = z.object({
  from: isoDateOpt,
  to: isoDateOpt,
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  ctId: z.string().min(1).optional(),
  profile: z.string().min(1).optional(),
});

export const auditEventsQuerySchema = baseAuditQuerySchema.extend({
  domain: z.enum(AUDIT_DOMAINS).optional(),
  action: z.string().min(1).optional(),
  actorUserId: z.string().min(1).optional(),
  resourceType: z.string().min(1).optional(),
  resourceId: z.string().min(1).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  initial: z.enum(['0', '1']).optional(),
});

export const auditAccessQuerySchema = baseAuditQuerySchema.extend({
  event: z.string().min(1).optional(),
  userId: z.string().min(1).optional(),
  initial: z.enum(['0', '1']).optional(),
});

export const auditTermsQuerySchema = baseAuditQuerySchema.extend({
  kind: termsKindEnum.optional(),
  version: z.string().min(1).optional(),
  userId: z.string().min(1).optional(),
});

export const auditTermsPendingQuerySchema = z.object({
  kind: termsKindEnum.default('TERMOS'),
  ctId: z.string().min(1).optional(),
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type AuditEventsQuery = z.infer<typeof auditEventsQuerySchema>;
export type AuditAccessQuery = z.infer<typeof auditAccessQuerySchema>;
export type AuditTermsQuery = z.infer<typeof auditTermsQuerySchema>;
export type AuditTermsPendingQuery = z.infer<typeof auditTermsPendingQuerySchema>;
