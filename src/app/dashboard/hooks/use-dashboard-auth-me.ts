import { useEffect, useState } from 'react';
import type { BillingAccountState } from '@/types/billing';
import type { AthleteEmancipationState } from '@/core/access/athlete-emancipation.logic';
import { fetchAuthMe, type AuthMePayload } from '@/lib/auth-me-client';

function resolveCtName(data: AuthMePayload, activeId: string | null): string | null {
  if (!activeId || activeId === 'PARTICULAR') return null;
  const currentMem = data.memberships?.find((m) => m.ctId === activeId);
  const currentCtx = data.availableContexts?.find((c) => c.id === activeId);
  return currentMem?.ct?.name || currentCtx?.label?.split(' (')[0] || null;
}

export function useDashboardAuthMe() {
  const [ctId, setCtId] = useState<string | null>(null);
  const [ctName, setCtName] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [followedPlayerIds, setFollowedPlayerIds] = useState<string[]>([]);
  const [activeArea, setActiveArea] = useState<string | null>(null);
  const [ctStatus, setCtStatus] = useState<'ACTIVE' | 'SUSPENDED' | null>(null);
  const [ctClosureStatus, setCtClosureStatus] = useState<'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | null>(null);
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const [emancipationStatus, setEmancipationStatus] = useState<AthleteEmancipationState | null>(null);
  const [isClubAthlete, setIsClubAthlete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchAuthMe()
      .then((data) => {
        if (cancelled || !data) return;
        const activeId = data.activeContextId ?? null;
        setCtId(activeId);
        setUserId(data.user?.id ?? null);
        setUserName(data.user?.name ?? null);
        setFollowedPlayerIds(data.followedPlayerIds ?? []);
        setActiveArea(data.activeArea ?? null);
        setIsClubAthlete(Boolean(data.athlete?.ctIds?.length));
        setCtStatus(data.ctStatus ?? null);
        setCtClosureStatus(data.ctClosureStatus ?? null);
        setBilling(data.billing ?? null);
        setEmancipationStatus(data.emancipationStatus ?? null);
        setCtName(resolveCtName(data, activeId));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return { ctId, ctName, userId, userName, followedPlayerIds, activeArea, isClubAthlete, ctStatus, ctClosureStatus, billing, emancipationStatus };
}
