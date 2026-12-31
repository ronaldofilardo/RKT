"use client";

import { useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/brand-logo';
import { FormField } from '@/components/ui/form-field';
import { requestPasswordRecovery } from '@/lib/auth-password.api';
import { maskPhone } from '@/lib/validators/masks';
import { validatePhoneField } from '@/lib/validators/field-validators';
import { formatIdentifierInput, validateIdentifier } from '@/app/signup/signup-validation.logic';

const validateOptionalPhone = (v: string) => (v.trim() ? validatePhoneField(v) : null);

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const idErr = validateIdentifier(identifier);
    if (idErr) { setError(idErr); return; }
    const phoneErr = validateOptionalPhone(contact);
    if (phoneErr) { setError(phoneErr); return; }
    setError(null);
    setLoading(true);
    try {
      const result = await requestPasswordRecovery(identifier.trim(), contact.trim() || undefined);
      if (!result.ok) setError(result.message);
      else setSuccess(true);
    } catch {
      setError('Sem conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-telemetry-base p-4">
      <div className="bg-telemetry-card rounded-2xl shadow-xl border border-telemetry-border/10 p-8 w-full max-w-md">
        <div className="flex justify-center mb-6">
          <BrandLogo size="lg" priority />
        </div>
        <h1 className="text-2xl font-bold text-center text-telemetry-text-primary mb-2">Esqueceu sua senha?</h1>
        <p className="text-sm text-center text-telemetry-text-muted mb-6">Informe o e-mail ou CPF da sua conta</p>
        {error && <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 text-sm rounded-lg">{error}</div>}
        {success ? (
          <div className="p-4 bg-telemetry-volt/10 border border-telemetry-volt/30 text-telemetry-volt rounded-lg text-center">
            <p className="font-semibold mb-2">Pronto! Verifique seu contato</p>
            <p className="text-xs mb-4 text-telemetry-text-muted">Se encontrarmos sua conta, você receberá um link para criar uma nova senha em breve.</p>
            <Link href="/login" className="inline-block bg-telemetry-blue hover:opacity-90 text-white font-semibold py-2 px-6 rounded-lg text-sm transition-colors">
              Ir para login
            </Link>
          </div>
        ) : (
          <form method="post" noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
            <FormField
              id="forgot-identifier"
              label="Seu e-mail ou CPF"
              labelClassName="sr-only"
              placeholder="Seu e-mail ou CPF"
              required
              value={identifier}
              onChange={setIdentifier}
              mask={formatIdentifierInput}
              validate={validateIdentifier}
              className="p-3 bg-telemetry-elevated/40"
            />
            <FormField
              id="forgot-contact"
              label="WhatsApp ou telefone (opcional)"
              labelClassName="sr-only"
              placeholder="WhatsApp ou telefone (opcional)"
              inputMode="tel"
              value={contact}
              onChange={setContact}
              mask={maskPhone}
              validate={validateOptionalPhone}
              className="p-3 bg-telemetry-elevated/40"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-telemetry-blue hover:opacity-90 text-white font-semibold py-3 rounded-lg disabled:opacity-50 mt-2 text-sm transition-colors cursor-pointer shadow-sm"
            >
              {loading ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
            <div className="text-center text-xs text-telemetry-text-muted mt-3 border-t border-telemetry-border/10 pt-3">
              Lembrou a senha? <Link href="/login" className="text-telemetry-blue-light font-semibold hover:underline">Voltar ao login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
