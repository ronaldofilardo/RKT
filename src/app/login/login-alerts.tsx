'use client';

import { useSearchParams } from 'next/navigation';
import { ERROR_CODES_PT } from '@/lib/error-messages.constants';

export function LoginErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg flex items-start gap-2 motion-safe:animate-[pulse_3s_ease-in-out_infinite]"
    >
      <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function PasswordChangeNotice() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 p-3 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-sm rounded-lg flex items-start gap-2"
    >
      <span aria-hidden="true">⏳</span>
      <span>Sua senha é provisória. Redirecionando para definir uma senha definitiva...</span>
    </div>
  );
}

export function LoginLockoutAlert({ countdown }: { countdown: string }) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg flex items-start gap-2"
    >
      <span aria-hidden="true">⏳</span>
      <span>
        Muitas tentativas de login. Tente novamente em{' '}
        <strong className="font-sans tabular-nums">{countdown}</strong>.
      </span>
    </div>
  );
}

export function ClosedAccountNotice({ clubName }: { clubName: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 p-3 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-sm rounded-lg motion-safe:animate-[pulse_3s_ease-in-out_infinite]"
    >
      O clube <strong>{clubName}</strong> solicitou o encerramento da conta e o acesso vinculado a ele foi encerrado. Você ainda pode continuar acessando os seus outros perfis ativos ou conta pessoal abaixo.
    </div>
  );
}

export function SessionRevokedNotice() {
  const searchParams = useSearchParams();
  if (searchParams?.get('reason') !== 'session_revoked') return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 p-3 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-sm rounded-lg flex items-start gap-2"
    >
      <span aria-hidden="true">🔒</span>
      <span>{ERROR_CODES_PT.SESSION_REVOKED}</span>
    </div>
  );
}
