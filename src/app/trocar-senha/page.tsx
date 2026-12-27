"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { BrandLogo } from '@/components/ui/brand-logo';
import { clearAuthState } from '@/lib/auth-client';
import { submitPasswordChange } from '@/lib/auth-password.api';
import { TrocarSenhaForm } from './components';

function TrocarSenhaContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [needsLayer1, setNeedsLayer1] = useState(Boolean(token));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) { setNeedsLayer1(true); return; }
    let active = true;
    fetch('/api/legal/layer1', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (active && data && data.accepted === false) setNeedsLayer1(true); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (needsLayer1 && !acceptTerms) {
      setError('Aceite os Termos de Uso e a Política de Privacidade para continuar.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await submitPasswordChange({
        token,
        currentPassword,
        newPassword,
        confirmPassword,
        acceptTerms: needsLayer1 ? acceptTerms : undefined,
      });
      if (!result.ok) {
        setError(result.message);
      } else {
        clearAuthState();
        if (typeof window !== 'undefined') window.location.href = '/login?exit=1';
      }
    } catch {
      setError('Sem conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-telemetry-card rounded-2xl shadow-xl border border-telemetry-border/10 p-8 w-full max-w-md">
      <div className="flex justify-center mb-6"><BrandLogo size="lg" priority /></div>
      <h1 className="text-2xl font-bold text-center text-telemetry-text-primary mb-2">
        {token ? 'Definir Nova Senha' : 'Trocar Senha'}
      </h1>
      <p className="text-sm text-center text-telemetry-text-muted mb-6">
        {token ? 'Crie sua nova senha de acesso' : 'Informe sua senha atual e crie uma nova senha'}
      </p>
      <TrocarSenhaForm
        currentPassword={currentPassword}
        setCurrentPassword={setCurrentPassword}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        error={error}
        loading={loading}
        hasToken={Boolean(token)}
        showTermsCheckbox={needsLayer1}
        acceptTerms={acceptTerms}
        setAcceptTerms={setAcceptTerms}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default function TrocarSenhaPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-telemetry-base p-4">
      <Suspense fallback={<div className="text-sm text-telemetry-text-muted">Carregando...</div>}>
        <TrocarSenhaContent />
      </Suspense>
    </div>
  );
}
