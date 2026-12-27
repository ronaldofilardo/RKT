import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { CURRENT_TERMS_VERSION } from '@/core/access/terms-constants';
import {
  hasAcceptedLayer1Terms,
  recordLayer1TermsAcceptance,
} from '@/services/terms-layer1.service';

const AcceptLayer1Schema = z.object({
  acceptTerms: z.literal(true, {
    message: 'É obrigatório aceitar os Termos de Uso e a Política de Privacidade.',
  }),
});

export async function GET(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const accepted = await hasAcceptedLayer1Terms(user.id, CURRENT_TERMS_VERSION);
  return NextResponse.json({ accepted, version: CURRENT_TERMS_VERSION });
}

export async function POST(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = AcceptLayer1Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'TERMS_REQUIRED', message: parsed.error.issues[0]?.message ?? 'Aceite obrigatório.' },
      { status: 400 },
    );
  }

  await recordLayer1TermsAcceptance({
    userId: user.id,
    origin: 'REACCEPT',
    version: CURRENT_TERMS_VERSION,
    ipHash: hashIp(extractClientIp(request)),
    userAgent: request.headers.get('user-agent') ?? null,
  });

  return NextResponse.json({ ok: true, accepted: true, version: CURRENT_TERMS_VERSION });
}
