'use client';

import { useCallback, useEffect, useState } from 'react';
import type { LegalDocumentKey } from '@/core/legal/legal-documents';

const acceptedMemoryCache = new Map<string, string>();

function getCacheKey(documentKey: LegalDocumentKey): string | null {
  if (typeof window === 'undefined') return null;
  const userId = window.sessionStorage?.getItem('user_id');
  return userId ? `rkt_legal_accepted:${userId}:${documentKey}` : null;
}

function isCachedAccepted(cacheKey: string | null): boolean {
  if (!cacheKey) return false;
  if (acceptedMemoryCache.has(cacheKey)) return true;
  try {
    const stored = window.sessionStorage?.getItem(cacheKey);
    if (stored) {
      acceptedMemoryCache.set(cacheKey, stored);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function persistAcceptedCache(cacheKey: string | null, version = '1'): void {
  if (!cacheKey) return;
  acceptedMemoryCache.set(cacheKey, version);
  try {
    window.sessionStorage?.setItem(cacheKey, version);
  } catch {
    // Ignora falha de quota em sessionStorage.
  }
}

export function clearLegalGateCache(): void {
  acceptedMemoryCache.clear();
}

/** Consulta se o usuário já aceitou um instrumento jurídico (fail-closed em erro). */
export function useLegalGate(documentKey: LegalDocumentKey | null) {
  const [needsAcceptance, setNeedsAcceptance] = useState(false);

  useEffect(() => {
    if (!documentKey) {
      setNeedsAcceptance(false);
      return;
    }
    const cacheKey = getCacheKey(documentKey);
    if (isCachedAccepted(cacheKey)) {
      setNeedsAcceptance(false);
      return;
    }

    let active = true;
    fetch(`/api/legal/accept?documentKey=${encodeURIComponent(documentKey)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        if (!d) {
          setNeedsAcceptance(true);
          return;
        }
        const versionOutdated = Boolean(d.currentVersion && d.documentVersion !== d.currentVersion);
        if (d.accepted === false || versionOutdated) {
          setNeedsAcceptance(true);
        } else if (d.accepted === true) {
          persistAcceptedCache(cacheKey, String(d.documentVersion || d.currentVersion || '1'));
        }
      })
      .catch(() => {
        if (active) setNeedsAcceptance(true);
      });

    return () => { active = false; };
  }, [documentKey]);

  const markAccepted = useCallback((version = '1') => {
    if (documentKey) persistAcceptedCache(getCacheKey(documentKey), version);
    setNeedsAcceptance(false);
  }, [documentKey]);

  return { needsAcceptance, markAccepted };
}
