'use client';

import { useCallback, useEffect, useState } from 'react';
import { LEGAL_DOCUMENTS, type LegalDocumentKey } from '@/core/legal/legal-documents';

const acceptedMemoryCache = new Map<string, string>();

function getCacheKey(documentKey: LegalDocumentKey, ctId?: string | null): string | null {
  if (typeof window === 'undefined') return null;
  const userId = window.sessionStorage?.getItem('user_id');
  if (!userId) return null;
  const scope = documentKey === 'A1_CLUBE_v1' && ctId ? `:${ctId}` : '';
  return `rkt_legal_accepted:${userId}:${documentKey}${scope}`;
}

function isCachedAccepted(cacheKey: string | null, expectedVersion: string): boolean {
  if (!cacheKey) return false;
  const cached = acceptedMemoryCache.get(cacheKey);
  if (cached) return cached === expectedVersion;
  try {
    const stored = window.sessionStorage?.getItem(cacheKey);
    if (stored) {
      acceptedMemoryCache.set(cacheKey, stored);
      return stored === expectedVersion;
    }
  } catch {
    return false;
  }
  return false;
}

function persistAcceptedCache(cacheKey: string | null, version: string): void {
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
export function useLegalGate(documentKey: LegalDocumentKey | null, ctId?: string | null) {
  const [needsAcceptance, setNeedsAcceptance] = useState(false);

  useEffect(() => {
    if (!documentKey) {
      setNeedsAcceptance(false);
      return;
    }
    const expectedVersion = LEGAL_DOCUMENTS[documentKey].version;
    const cacheKey = getCacheKey(documentKey, ctId);
    if (isCachedAccepted(cacheKey, expectedVersion)) {
      setNeedsAcceptance(false);
      return;
    }

    const params = new URLSearchParams({ documentKey });
    if (documentKey === 'A1_CLUBE_v1' && ctId) params.set('ctId', ctId);

    let active = true;
    fetch(`/api/legal/accept?${params.toString()}`)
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
          persistAcceptedCache(cacheKey, String(d.documentVersion || d.currentVersion || expectedVersion));
        }
      })
      .catch(() => {
        if (active) setNeedsAcceptance(true);
      });

    return () => { active = false; };
  }, [documentKey, ctId]);

  const markAccepted = useCallback((version?: string) => {
    if (documentKey) {
      const resolved = version || LEGAL_DOCUMENTS[documentKey].version;
      persistAcceptedCache(getCacheKey(documentKey, ctId), resolved);
    }
    setNeedsAcceptance(false);
  }, [documentKey, ctId]);

  return { needsAcceptance, markAccepted };
}
