'use client';

import type { PendingPasswordResetItem } from './password-resets.types';

interface PasswordResetRowProps {
  item: PendingPasswordResetItem;
  busy: boolean;
  onIssue: (item: PendingPasswordResetItem) => void;
  onReject: (item: PendingPasswordResetItem) => void;
}

export function PasswordResetRow({ item, busy, onIssue, onReject }: PasswordResetRowProps) {
  return (
    <tr className="border-b border-telemetry-border/15 hover:bg-telemetry-elevated/30 transition-colors">
      <td className="px-3 py-3 text-sm text-telemetry-text-primary font-medium">
        <div>{item.user.name}</div>
        <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/20 text-telemetry-blue">
          {item.user.role}
        </span>
      </td>
      <td className="px-3 py-3 text-sm text-telemetry-text-muted">{item.user.email}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-primary">{item.contactHint ?? '—'}</td>
      <td className="px-3 py-3 text-xs text-telemetry-text-muted">{new Date(item.requestedAt).toLocaleString('pt-BR')}</td>
      <td className="px-3 py-3 text-right space-x-2 whitespace-nowrap">
        <button
          type="button"
          disabled={busy}
          aria-busy={busy || undefined}
          onClick={() => onIssue(item)}
          className="px-3 py-1.5 rounded-lg bg-telemetry-blue text-white text-xs font-semibold hover:bg-telemetry-blue/90 disabled:opacity-50 disabled:pointer-events-none"
        >
          {busy ? 'Processando...' : 'Emitir link (30 min)'}
        </button>
        <button
          type="button"
          disabled={busy}
          aria-busy={busy || undefined}
          onClick={() => onReject(item)}
          className="px-3 py-1.5 rounded-lg bg-telemetry-error/20 text-telemetry-error text-xs font-semibold hover:bg-telemetry-error/30 disabled:opacity-50 disabled:pointer-events-none"
        >
          Rejeitar
        </button>
      </td>
    </tr>
  );
}
