"use client";

import { useState, useEffect, useCallback } from 'react';
import { subscribeAuthMe } from '@/lib/auth-me-client';
import type { MeResponse, GestorTab } from './types';
import { fetchMe } from './data-logic';
import { GestorLoading } from './loading';
import { GestorError } from './error-state';
import { SuspendedStatus, ClosedAccountStatus } from './status-pages';
import { GestorDashboard } from './dashboard';

export default function GestorPage() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [tab, setTab] = useState<GestorTab>('coaches');
  const [error, setError] = useState<string | null>(null);

  const fetchMeData = useCallback(async () => {
    try {
      const data = await fetchMe();
      setMe(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar perfil');
    }
  }, []);

  useEffect(() => subscribeAuthMe((updated) => {
    if (updated) setMe(updated as unknown as MeResponse);
  }), []);

  useEffect(() => {
    fetchMeData();
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('tab') as GestorTab;
      if (q === 'affiliates') setTab('athletes');
      else if (q && ['coaches', 'athletes', 'matches', 'club', 'solicitacoes', 'help'].includes(q)) setTab(q);
    }
  }, [fetchMeData]);

  if (!me) return <GestorLoading />;
  if (error) return <GestorError error={error} />;
  if (me.ctClosureStatus === 'APPROVED') return <ClosedAccountStatus />;
  if (me.ctStatus === 'SUSPENDED') return <SuspendedStatus />;

  return (
    <GestorDashboard
      me={me}
      tab={tab}
      setTab={setTab}
    />
  );
}
