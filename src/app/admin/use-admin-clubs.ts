'use client';

import { useState, useCallback } from 'react';
import { adminClient, type AdminClub } from '@/services/adminClient';

/** Estado, carregamento e isenção de cobrança de clubes e academias no painel Admin. */
export function useAdminClubs() {
  const [clubs, setClubs] = useState<AdminClub[]>([]);
  const [clubsLoading, setClubsLoading] = useState(false);
  const [clubsError, setClubsError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [togglingClubId, setTogglingClubId] = useState<string | null>(null);

  const loadClubs = useCallback(async () => {
    setClubsLoading(true);
    setClubsError(null);
    try {
      const token = typeof window !== 'undefined' ? sessionStorage.getItem('access_token') : null;
      const data = await adminClient.listClubs(token);
      setClubs(data.items ?? []);
      setLoaded(true);
    } catch {
      setClubsError('Erro ao carregar clubes e academias');
    } finally {
      setClubsLoading(false);
    }
  }, []);

  const toggleBillingExempt = useCallback(async (club: AdminClub) => {
    setTogglingClubId(club.id);
    setClubsError(null);
    try {
      const token = typeof window !== 'undefined' ? sessionStorage.getItem('access_token') : null;
      const nextExempt = !club.billingExempt;
      const { item } = await adminClient.setClubBillingExempt(club.id, nextExempt, token);
      setClubs((prev) => prev.map((c) => (c.id === club.id ? { ...c, ...item } : c)));
    } catch {
      setClubsError('Erro ao atualizar isenção de cobrança');
    } finally {
      setTogglingClubId(null);
    }
  }, []);

  return { clubs, clubsLoading, clubsError, loaded, togglingClubId, loadClubs, toggleBillingExempt };
}
