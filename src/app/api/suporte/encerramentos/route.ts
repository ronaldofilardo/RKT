import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { listAccountClosuresLogic } from './encerramentos.logic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:memberships:manage', () => ({ targetsPlatform: false }), async () => {
    try {
      const data = await listAccountClosuresLogic();
      return NextResponse.json(data);
    } catch (error) {
      return reportApiError(error);
    }
  });
}
