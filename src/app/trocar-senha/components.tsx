'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { TermsAcceptanceCheckbox } from '@/components/legal/terms-acceptance-checkbox';
import { useHydrated } from '@/hooks/use-hydrated';

interface TrocarSenhaFormProps {
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  error: string | null;
  loading: boolean;
  hasToken?: boolean;
  showTermsCheckbox?: boolean;
  acceptTerms?: boolean;
  setAcceptTerms?: (v: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel?: () => void;
}

export function TrocarSenhaForm({
  currentPassword, setCurrentPassword, newPassword, setNewPassword,
  confirmPassword, setConfirmPassword, error, loading, hasToken,
  showTermsCheckbox = false, acceptTerms = false, setAcceptTerms,
  onSubmit, onCancel,
}: TrocarSenhaFormProps) {
  const hydrated = useHydrated();
  const passwordsMatch = !confirmPassword || newPassword === confirmPassword;
  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-3">
      {error && (
        <div role="alert" className="mb-2 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 text-sm rounded-lg flex flex-col gap-1.5">
          <span>{error}</span>
          {onCancel && <button type="button" onClick={onCancel} className="text-xs underline font-semibold text-left cursor-pointer">Sair desta conta e voltar ao login</button>}
        </div>
      )}
      {!hasToken && <PasswordInput id="trocar-current-password" name="currentPassword" placeholder="Senha atual" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="p-3 text-sm" />}
      <PasswordInput id="trocar-new-password" name="newPassword" placeholder="Nova senha (mínimo 8 caracteres)" autoComplete="new-password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="p-3 text-sm" />
      <div>
        <PasswordInput id="trocar-confirm-password" name="confirmPassword" placeholder="Confirmar nova senha" autoComplete="new-password" required minLength={8} error={!passwordsMatch} aria-describedby={!passwordsMatch ? 'trocar-confirm-error' : undefined} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="p-3 text-sm" />
        {!passwordsMatch && <span id="trocar-confirm-error" role="status" className="text-xs text-telemetry-error dark:text-red-300 mt-1 block font-medium">As senhas não coincidem</span>}
      </div>
      {showTermsCheckbox && setAcceptTerms && <TermsAcceptanceCheckbox id="trocar-accept-terms" checked={acceptTerms} onChange={setAcceptTerms} disabled={loading} />}
      <Button type="submit" fullWidth isLoading={loading} disabled={!hydrated || !passwordsMatch || (showTermsCheckbox && !acceptTerms)}>
        {loading ? 'Alterando senha...' : 'Trocar Senha'}
      </Button>
      <div className="text-center text-xs text-telemetry-text-muted mt-3 border-t border-telemetry-border/15 pt-3">
        Deseja acessar com outra conta?{' '}
        {onCancel ? <button type="button" onClick={onCancel} className="text-telemetry-blue-light font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0">Sair e fazer login</button> : <Link href="/login?exit=1" className="text-telemetry-blue-light font-semibold hover:underline">Fazer login</Link>}
      </div>
    </form>
  );
}

export function TrocarSenhaSuccess({ onLoginClick }: { onLoginClick: (e: React.MouseEvent) => void }) {
  return (
    <div className="p-4 bg-telemetry-volt/10 border border-telemetry-volt/30 text-telemetry-volt rounded-lg text-center">
      <p className="font-semibold mb-2">Senha alterada com sucesso!</p>
      <p className="text-sm text-telemetry-text-muted mb-4">Você já pode acessar a plataforma com sua nova senha.</p>
      <Button type="button" onClick={onLoginClick}>
        Ir para o Login
      </Button>
    </div>
  );
}
