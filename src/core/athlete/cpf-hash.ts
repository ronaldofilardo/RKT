import { createHmac } from 'crypto';
import { cleanCpf } from './cpf';

/** Gera hash HMAC-SHA256 determinístico usando o pepper secreto da plataforma (server-only). */
export function hashCpf(cpf: string, pepper: string): string {
  const normalized = cleanCpf(cpf);
  return createHmac('sha256', pepper).update(normalized).digest('hex');
}
