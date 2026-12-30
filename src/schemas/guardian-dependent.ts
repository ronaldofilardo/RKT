import { z } from 'zod';
import { isMinor } from '@/core/access/age';
import { GuardianPurposeSchema, GuardianRelationshipSchema } from './guardian';
import { NicknameSchema } from './player';

/** Payload de cadastro direto de dependente menor (ECA) ou beneficiário 18+ (Plano Família). */
export const AddDependentSchema = z.object({
  minorName: z.string().trim().min(3, 'Nome do dependente deve ter no mínimo 3 caracteres.').max(120),
  minorBirthDate: z
    .string()
    .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Informe uma data de nascimento válida.'),
  minorCpf: z
    .string()
    .optional()
    .transform((value) => (value ? value.replace(/\D/g, '') : undefined)),
  adultEmail: z.string().trim().email('Informe um e-mail válido para o beneficiário maior de 18 anos.').max(160).optional(),
  relationship: GuardianRelationshipSchema.default('PAI'),
  purposes: z.array(GuardianPurposeSchema).optional().default([]),
  declaration: z.boolean().optional().default(false),
  termsVersion: z.string().default('2.0'),
  contentHash: z.string().default('v2.0-initial-hash'),
}).superRefine((data, ctx) => {
  if (isMinor(data.minorBirthDate)) {
    if (!data.purposes.includes('DATA')) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['purposes'], message: 'O consentimento DATA é obrigatório.' });
    }
    if (data.declaration !== true) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['declaration'], message: 'A declaração de responsabilidade legal é obrigatória.' });
    }
  } else if (!data.adultEmail) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['adultEmail'],
      message: 'Informe o e-mail do beneficiário maior de 18 anos para envio do link de acesso.',
    });
  }
});

export type AddDependentInput = z.infer<typeof AddDependentSchema>;

const NullableNicknameSchema = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim() : v),
  z.union([z.literal(''), NicknameSchema]).nullable().optional().transform((v) => (v === '' ? null : v)),
);

/** Payload de edição cadastral permitida ao responsável legal sobre um dependente menor. */
export const UpdateGuardianDependentSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120).optional(),
  nickname: NullableNicknameSchema,
});

export type UpdateGuardianDependentInput = z.infer<typeof UpdateGuardianDependentSchema>;
