'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/brand-logo';
import { useHydrated } from '@/hooks/use-hydrated';
import { useLoginForm } from './use-login-form';
import { useLoginLockout } from './use-login-lockout';
import { LoginFormFields } from './login-form-fields';
import { LoginContextSelector } from './login-context-selector';
import { ClosedAccountNotice, LoginErrorAlert, LoginLockoutAlert, PasswordChangeNotice, SessionRevokedNotice } from './login-alerts';

function LoginFormContent() {
  const hydrated = useHydrated();
  const { isLockedOut, countdown, startLockout } = useLoginLockout();
  const {
    formRef, error, errorField, isLoading, pendingContexts, closedContexts,
    passwordChangeNotice, submitLoginForm, selectContext, cancelContextSelection,
  } = useLoginForm(startLockout);

  return (
    <div className="bg-telemetry-card rounded-2xl shadow-xl border border-telemetry-border/10 p-8 w-full max-w-md">
      <div className="flex justify-center mb-6">
        <BrandLogo size="lg" priority />
      </div>
      <h1 className="sr-only">RKT Tennis</h1>

      {isLockedOut && <LoginLockoutAlert countdown={countdown} />}
      {!isLockedOut && error && <LoginErrorAlert message={error} />}
      {!isLockedOut && !error && <SessionRevokedNotice />}

      {passwordChangeNotice && <PasswordChangeNotice />}
      {closedContexts.length > 0 && <ClosedAccountNotice clubName={closedContexts[0].clubName} />}

      {pendingContexts ? (
        <LoginContextSelector
          contexts={pendingContexts}
          isLoading={isLoading}
          onSelect={selectContext}
          onCancel={cancelContextSelection}
        />
      ) : (
        <>
          <p className="text-sm text-center text-telemetry-text-muted mb-6">
            Entre com e-mail ou CPF
          </p>
          <form method="post" ref={formRef} onSubmit={submitLoginForm} className="flex flex-col gap-4">
            <LoginFormFields errorField={errorField} />

            <button
              type="submit"
              disabled={!hydrated || isLoading || passwordChangeNotice || isLockedOut}
              className="w-full bg-telemetry-blue hover:opacity-90 text-white font-semibold py-3 rounded-lg disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
            >
              {passwordChangeNotice ? 'Redirecionando...' : isLockedOut ? `Aguarde ${countdown}` : isLoading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-2 text-center text-sm text-telemetry-text-muted border-t border-telemetry-border/10 pt-4">
            <Link
              href="/forgot"
              className="text-telemetry-blue-light hover:underline font-medium text-xs"
            >
              Esqueceu sua senha?
            </Link>
            <div className="text-telemetry-text-muted text-xs">
              Novo no RKT?{' '}
              <Link
                href="/signup"
                className="text-telemetry-blue-light hover:underline font-semibold"
              >
                Criar conta
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-telemetry-base p-4">
      <Suspense fallback={<div className="text-sm text-telemetry-text-muted">Carregando login...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
