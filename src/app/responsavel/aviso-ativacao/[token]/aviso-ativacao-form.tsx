'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PlanDefinition } from '@/types/billing';
import { GuardianModeCards, type GuardianAccessMode } from '@/components/guardian/guardian-mode-cards';
import { TermsAcceptanceCheckbox } from '@/components/legal/terms-acceptance-checkbox';
import { activateGuardianInvite } from '../../guardian-invites.api';

interface AvisoAtivacaoFormProps {
  token: string;
  minorName: string;
  guardianName: string;
  plans?: PlanDefinition[];
}

const MODE_LABELS: Record<GuardianAccessMode, string> = {
  BASIC: 'Conta Básica de Acompanhamento',
  RESPONSAVEL_PRO: 'Conta Responsável Pro',
  FAMILY: 'Plano Família',
};

export function AvisoAtivacaoForm({ token, minorName, guardianName, plans }: AvisoAtivacaoFormProps) {
  const [accessMode, setAccessMode] = useState<GuardianAccessMode>('BASIC');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError('A senha deve ter no mínimo 6 caracteres.');
    if (password !== confirmPassword) return setError('As senhas digitadas não coincidem.');
    if (!acceptTerms) return setError('Aceite os Termos de Uso e a Política de Privacidade.');
    setSubmitting(true); setError(null);
    try {
      await activateGuardianInvite(token, { password, accessMode, acceptTerms: true });
      setSuccess(true);
    } catch (err: any) { setError(err.message || 'Erro inesperado.'); }
    finally { setSubmitting(false); }
  };

  if (success) {
    const isPaidMode = accessMode === 'RESPONSAVEL_PRO' || accessMode === 'FAMILY';
    const nextHref = isPaidMode
      ? `/login?next=${encodeURIComponent(`/responsavel?plano=${accessMode}`)}`
      : '/login';
    return (
      <div className="bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-6 text-center space-y-4 shadow-xl">
        <div className="text-4xl">🎉</div>
        <h2 className="text-lg font-bold text-telemetry-text-primary">Conta Ativada com Sucesso!</h2>
        <p className="text-xs text-telemetry-text-muted">
          Olá, <strong>{guardianName}</strong>! Sua <strong>{MODE_LABELS[accessMode]}</strong> está pronta para acompanhar <strong>{minorName}</strong>.
          {isPaidMode && ' Ao entrar, você já tem 3 partidas grátis e poderá assinar o plano escolhido diretamente no painel.'}
        </p>
        <Link href={nextHref as any} className="inline-block bg-telemetry-blue text-white py-2 px-6 rounded-lg text-xs font-semibold hover:bg-telemetry-blue/90">
          {isPaidMode ? 'Fazer Login e Assinar Plano' : 'Fazer Login no RKT'}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-telemetry-text-primary block">Escolha seu Modo de Acesso:</span>
        <GuardianModeCards value={accessMode} onChange={setAccessMode} plans={plans} name="aviso-access-mode" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="password" className="text-[11px] font-medium text-telemetry-text-muted block mb-1">Crie sua Senha (mín. 6 dígitos)</label>
          <input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-telemetry-base border border-telemetry-border/30 rounded-lg p-2 text-xs text-telemetry-text-primary" />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="text-[11px] font-medium text-telemetry-text-muted block mb-1">Confirme a Senha</label>
          <input id="confirmPassword" type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" className="w-full bg-telemetry-base border border-telemetry-border/30 rounded-lg p-2 text-xs text-telemetry-text-primary" />
        </div>
      </div>
      <TermsAcceptanceCheckbox
        id="aviso-accept-terms"
        checked={acceptTerms}
        onChange={setAcceptTerms}
        disabled={submitting}
      />
      <button type="submit" disabled={submitting || !password || !acceptTerms} className="w-full bg-telemetry-blue text-white font-semibold py-2.5 rounded-lg text-sm hover:bg-telemetry-blue/90 disabled:opacity-40 cursor-pointer">
        {submitting ? 'Ativando...' : 'Ativar Minha Conta de Responsável'}
      </button>
    </form>
  );
}
