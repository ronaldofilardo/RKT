'use client';

import { useEffect, useState } from 'react';
import { CURRENT_TERMS_VERSION } from '@/core/access/terms-constants';
import { TermsAcceptanceCheckbox } from './terms-acceptance-checkbox';

function getCacheKey(): string | null {
  if (typeof window === 'undefined') return null;
  const userId = window.sessionStorage?.getItem('user_id');
  return userId ? `rkt_layer1_accepted:${userId}:${CURRENT_TERMS_VERSION}` : null;
}

/** Modal bloqueante de Camada 1 (TERMOS + PRIVACIDADE) para contas legadas sem aceite vigente. */
export function Layer1TermsGate() {
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cacheKey = getCacheKey();
    if (cacheKey && window.sessionStorage?.getItem(cacheKey) === 'true') return;
    let active = true;
    const req = fetch('/api/legal/layer1', { credentials: 'same-origin' });
    if (!req || typeof req.then !== 'function') return;
    req
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.accepted) {
          if (cacheKey) window.sessionStorage?.setItem(cacheKey, 'true');
        } else {
          setOpen(true);
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function handleConfirm() {
    if (!accepted) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/legal/layer1', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acceptTerms: true }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message || 'Falha ao registrar aceite. Tente novamente.');
        return;
      }
      const cacheKey = getCacheKey();
      if (cacheKey) window.sessionStorage?.setItem(cacheKey, 'true');
      setOpen(false);
    } catch {
      setError('Sem conexão. Verifique sua internet e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="layer1-terms-title">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div className="relative bg-telemetry-card border border-telemetry-border/20 rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
        <div className="space-y-1">
          <h2 id="layer1-terms-title" className="text-lg font-bold text-telemetry-text-primary">Atualização de Termos e Privacidade</h2>
          <p className="text-xs text-telemetry-text-muted leading-relaxed">
            Para continuar usando sua conta no RKT, confirme que leu e aceita os documentos vigentes (v{CURRENT_TERMS_VERSION}).
          </p>
        </div>
        {error && <div className="p-2.5 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        <TermsAcceptanceCheckbox id="layer1-gate-checkbox" checked={accepted} onChange={setAccepted} disabled={submitting} />
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!accepted || submitting}
          className="w-full py-2.5 px-4 bg-telemetry-blue text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-40 cursor-pointer"
        >
          {submitting ? 'Registrando aceite...' : 'Confirmar e Continuar'}
        </button>
      </div>
    </div>
  );
}
