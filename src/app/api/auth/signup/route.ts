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
  role: z.enum(['ATLETA', 'TREINADOR', 'ESPECTADOR', 'GESTOR', 'RESPONSAVEL']),
  cpf: z.string().optional(),
  email: z.string().optional(),
  birthDate: z.string().optional(),
  origem: z.string().max(60).optional(),
  inviteToken: z.string().min(10).max(200).optional(),
  guardianProfile: GuardianProfileSchema.optional(),
});

function validateInput(body: unknown): { ok: true; data: SignupInput } | { ok: false; response: NextResponse } {
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message || 'Dados cadastrais inválidos';
    const fieldMap: Record<string, string> = {};
    for (const err of parsed.error.issues) {
      const p = err.path.join('.');
      if (p && !fieldMap[p]) fieldMap[p] = err.message;
    }
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'VALIDATION_ERROR', message: firstErr, fields: fieldMap, details: parsed.error.flatten() },
        { status: 400 },
      ),
    };
  }
  const { name, identifier, password, role, cpf, email, birthDate, origem, inviteToken, guardianProfile } = parsed.data;
  if (role === 'RESPONSAVEL' && !guardianProfile) {
    return { ok: false, response: NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Informe os dados do menor dependente.' }, { status: 400 }) };
  }
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes('@');
  const fail = (message: string) => ({ ok: false as const, response: NextResponse.json({ error: 'VALIDATION_ERROR', message }, { status: 400 }) });

  let cpfValue: string | undefined;
  let emailValue: string | undefined;
  if (isEmail) {
    emailValue = trimmed.toLowerCase();
    if (cpf) {
      if (!isValidCpf(cpf)) return fail('CPF inválido');
      cpfValue = cleanCpf(cpf);
    }
  } else {
    if (!isValidCpf(trimmed)) return fail('CPF inválido');
    cpfValue = cleanCpf(trimmed);
    if (email?.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return fail('E-mail inválido');
      emailValue = email.trim().toLowerCase();
    }
  }

  return {
    ok: true,
    data: { name, identifier: trimmed, password, role, cpf: cpfValue ?? null, email: emailValue ?? null, birthDate, origem, inviteToken, guardianProfile },
  };
}

export async function POST(request: NextRequest) {
  const ip = extractClientIp(request) ?? 'unknown';
  try {
    await checkSignupRateLimit(ip);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'RATE_LIMIT', message: error.message },
        { status: 429 },
      );
    }
    throw error;
  }

  const body = await request.json().catch(() => null);
  const validation = validateInput(body);
  if (!validation.ok) return validation.response;

  const ipHash = hashIp(extractClientIp(request)) ?? 'v2:unknown';
  const userAgent = request.headers.get('user-agent') ?? null;
  const req = new NextRequest(request.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validation.data),
  });
  return signupPost(req as unknown as Request, ipHash, userAgent);
}
