import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { CreateUserInputSchema, ListUsersInputSchema } from '@/schemas/contracts';
import { withAccessHandler } from '@/lib/access-handler';
import { listAllUsers, createUser } from '@/services/adminService';
import { validatedRequest, reportApiError } from '@/lib/api.logic';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:users:manage', () => ({ targetsPlatform: false }), async () => {
    try {
      const { searchParams } = request.nextUrl;

      const parsed = ListUsersInputSchema.safeParse({
        cursor: searchParams.get('cursor') ?? undefined,
        limit: searchParams.get('limit') ?? '20',
        role: searchParams.get('role') ?? undefined,
      });

      if (!parsed.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const { cursor, limit, role } = parsed.data;
      const users = await listAllUsers({ cursor, limit, role });
      const nextCursor = users.length === limit ? users[users.length - 1].id : null;

      return NextResponse.json({ data: { users, nextCursor } });
    } catch (error) {
      logger.error('[ADMIN USERS GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  const resolveTarget = async () => {
    const raw = (await request.clone().json().catch(() => null)) as { role?: string; preset?: string | null } | null;
    return { targetsPlatform: raw?.role === 'ADMIN' || Boolean(raw?.preset) };
  };
  return withAccessHandler(request, 'platform:users:manage', resolveTarget, async () => {
    try {
      const body = await validatedRequest(request, CreateUserInputSchema);

      const result = await createUser(body);

      if ('error' in result) {
        if (result.error === 'EMAIL_ALREADY_EXISTS') {
          return NextResponse.json(
            { error: 'EMAIL_ALREADY_EXISTS', message: 'Email já cadastrado' },
            { status: 409 }
          );
        }
        if (result.error === 'CPF_ALREADY_EXISTS') {
          return NextResponse.json(
            { error: 'CPF_ALREADY_EXISTS', message: 'CPF já cadastrado' },
            { status: 409 }
          );
        }
        return NextResponse.json({ error: result.error }, { status: 500 });
      }

      return NextResponse.json({ data: result }, { status: 201 });
    } catch (error) {
      logger.error('[ADMIN USERS POST]', error);
      return reportApiError(error);
    }
  });
}
