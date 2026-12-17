import { z } from 'zod';
import { isMinor } from '@/core/access/age';
import { GuardianPurposeSchema, GuardianRelationshipSchema } from './guardian';

/** Payload de cadastro direto de novo dependente por um responsável autenticado. */
export const AddDependentSchema = z.object({
  minorName: z.string().trim().min(3, 'Nome do dependente deve ter no mínimo 3 caracteres.').max(120),
  minorBirthDate: z
    .string()
    .refine(
      (value) => !Number.isNaN(new Date(value).getTime()) && isMinor(value),
      'Informe a data de nascimento de um menor de 18 anos.',
    ),
  minorCpf: z
    .string()
    .optional()
    .transform((value) => (value ? value.replace(/\D/g, '') : undefined)),
  relationship: GuardianRelationshipSchema,
  purposes: z
    .array(GuardianPurposeSchema)
    .min(1)
    .refine((purposes) => purposes.includes('DATA'), 'O consentimento DATA é obrigatório.'),
  declaration: z
    .boolean()
    .refine((v) => v === true, 'A declaração de responsabilidade legal é obrigatória.'),
  termsVersion: z.string().default('2.0'),
  contentHash: z.string().default('v2.0-initial-hash'),
});

export type AddDependentInput = z.infer<typeof AddDependentSchema>;
