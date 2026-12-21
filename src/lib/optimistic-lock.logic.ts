import { NextResponse } from 'next/server';

export function versionConflictResponse(): NextResponse {
  return NextResponse.json(
    {
      error: 'VERSION_CONFLICT',
      message: 'Registro atualizado por outro usuário. Recarregue e tente novamente.',
    },
    { status: 409 },
  );
}
