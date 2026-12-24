import type { RescissionReason } from '@/domain/rescission-rules';
import type { CloseAccountPreviewData } from './club-close-account-modal-body';

export async function fetchCloseAccountPreview(): Promise<CloseAccountPreviewData | null> {
  const res = await fetch('/api/gestor/club/close-account');
  if (!res.ok) return null;
  const data = await res.json();
  return (data?.data ?? null) as CloseAccountPreviewData | null;
}

export async function submitCloseAccountRequest(input: {
  reason: RescissionReason;
  clubNameConfirmation: string;
}): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch('/api/gestor/club/close-account', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok,
    message: res.ok ? undefined : (data.message || 'Falha ao encerrar conta.'),
  };
}
