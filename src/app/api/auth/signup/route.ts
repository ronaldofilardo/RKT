import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cleanCpf, isValidCpf } from '@/core/athlete/cpf';
import { GuardianProfileSchema } from '@/schemas/guardian';
import { signupPost, type SignupInput } from './signup-post.logic';
import { checkSignupRateLimit } from './signup-ratelimit.logic';
import { RateLimitError } from '@/lib/errors';
import { extractClientIp, hashIp } from '@/lib/hash-ip';

const SignupSchema = z.object({
  name: z.string().min(2).max(120),
  identifier: z.string().min(3).max(120),
  password: z.string().min(8).max(128),
  role: z.enum(['ATLETA', 'TREINADOR', 'RESPONSAVEL']),
  cpf: z.string().optional(),
  email: z.string().optional(),
  birthDate: z.string().optional(),
  origem: z.string().max(60).optional(),
  inviteToken: z.string().min(10).max(200).optional(),
  planId: z.string().min(2).max(60).optional(),
  cycle: z.enum(['MONTHLY', 'YEARLY']).optional(),
  guardianProfile: GuardianProfileSchema.optional(),
});

function validationFail(message: string) {
  return { ok: false as const, response: NextResponse.json({ error: 'VALIDATION_ERROR', message }, { status: 400 }) };
}

function parseIdentifiers(identifier: string, cpf?: string, email?: string) {
  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    if (cpf && !isValidCpf(cpf)) return validationFail('CPF inválido');
    return { ok: true as const, trimmed, emailValue: trimmed.toLowerCase(), cpfValue: cpf ? cleanCpf(cpf) : undefined };
  }
  if (!isValidCpf(trimmed)) return validationFail('CPF inválido');
  const trimmedEmail = email?.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) return validationFail('E-mail inválido');
  return { ok: true as const, trimmed, cpfValue: cleanCpf(trimmed), emailValue: trimmedEmail?.toLowerCase() };
}

function validateInput(body: unknown): { ok: true; data: SignupInput } | { ok: false; response: NextResponse } {
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message || 'Dados cadastrais inválidos';
    const fieldMap: Record<string, string> = {};
    for (const err of parsed.error.issues) {
      const p = err.path.join('.');
      if (p && !fieldMap[p]) fieldMap[p] = err.message;
    }
    return { ok: false, response: NextResponse.json({ error: 'VALIDATION_ERROR', message: firstErr, fields: fieldMap, details: parsed.error.flatten() }, { status: 400 }) };
  }
  const { name, identifier, password, role, cpf, email, birthDate, origem, inviteToken, planId, cycle, guardianProfile } = parsed.data;
  if (role === 'RESPONSAVEL' && !guardianProfile) return validationFail('Informe os dados do menor dependente.');
  const ids = parseIdentifiers(identifier, cpf, email);
  if (!ids.ok) return ids;
  return {
    ok: true,
    data: { name, identifier: ids.trimmed, password, role, cpf: ids.cpfValue ?? null, email: ids.emailValue ?? null, birthDate, origem, inviteToken, planId, cycle, guardianProfile },
  };
}

export async function POST(request: NextRequest) {
  const ip = extractClientIp(request) ?? 'unknown';
  try {
    await checkSignupRateLimit(ip);
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: 'RATE_LIMIT', message: error.message }, { status: 429 });
    throw error;
  }
  const validation = validateInput(await request.json().catch(() => null));
  if (!validation.ok) return validation.response;
  const ipHash = hashIp(extractClientIp(request)) ?? 'v2:unknown';
  const req = new NextRequest(request.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validation.data) });
  return signupPost(req as unknown as Request, ipHash, request.headers.get('user-agent') ?? null);
}
