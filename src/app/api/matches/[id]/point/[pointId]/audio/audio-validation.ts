import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ALLOWED_MIME_TYPES, MAX_AUDIO_SIZE, getDurationError, hasValidAudioSignature, normalizeMime, parseDuration } from './route.logic';

export { normalizeMime };

export interface ValidAudioUpload {
  file: File;
  durationMs: number;
}

type UploadValidation =
  | { ok: true; data: ValidAudioUpload }
  | { ok: false; response: NextResponse };

function jsonError(error: string, message: string, status: number) {
  return NextResponse.json({ error, message }, { status });
}

export async function validateAudioUpload(request: NextRequest): Promise<UploadValidation> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('multipart/form-data')) {
    return { ok: false, response: jsonError('INVALID_CONTENT_TYPE', 'Esperado multipart/form-data', 400) };
  }

  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return { ok: false, response: jsonError('MISSING_FILE', 'Campo "file" é obrigatório', 400) };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, response: jsonError('INVALID_MIME', `Tipo "${file.type}" não suportado. Use: audio/webm, audio/mp4 ou audio/ogg`, 400) };
  }

  if (file.size > MAX_AUDIO_SIZE) {
    return { ok: false, response: jsonError('FILE_TOO_LARGE', `Áudio deve ter no máximo ${MAX_AUDIO_SIZE / 1024}KB. Tamanho: ${Math.round(file.size / 1024)}KB`, 400) };
  }

  const durationMs = parseDuration(formData.get('durationMs'));
  const durationError = getDurationError(durationMs);
  if (durationError) {
    return { ok: false, response: jsonError(durationError.error, durationError.message, 400) };
  }

  const headerBytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!hasValidAudioSignature(headerBytes, file.type)) {
    return { ok: false, response: jsonError('INVALID_SIGNATURE', 'Conteúdo do arquivo não corresponde a um áudio válido.', 400) };
  }

  return { ok: true, data: { file, durationMs } };
}
