import { useEffect, useState } from 'react';
import type { BillingAccountState } from '@/types/billing';
import type { AthleteEmancipationState } from '@/core/access/athlete-emancipation.logic';
import { fetchAuthMe } from '@/lib/auth-me-client';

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

  useEffect(() => {
    let cancelled = false;
    fetchAuthMe()
      .then((data) => {
        if (!cancelled && data) {
          const activeId = data.activeContextId ?? null;
          setCtId(activeId);
          setUserId(data.user?.id ?? null);
          setUserName(data.user?.name ?? null);
          setFollowedPlayerIds(data.followedPlayerIds ?? []);
          setActiveArea(data.activeArea ?? null);
          setCtStatus((data.ctStatus as 'ACTIVE' | 'SUSPENDED' | null) ?? null);
          setCtClosureStatus((data.ctClosureStatus as 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | null) ?? null);
          setBilling(data.billing ?? null);
          setEmancipationStatus(data.emancipationStatus ?? null);
          if (activeId && activeId !== 'PARTICULAR') {
            const currentMem = data.memberships?.find((m: any) => m.ctId === activeId);
            const currentCtx = data.availableContexts?.find((c: any) => c.id === activeId);
            setCtName(currentMem?.ct?.name || currentCtx?.label?.split(' (')[0] || null);
          } else {
            setCtName(null);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return { ctId, ctName, userId, userName, followedPlayerIds, activeArea, ctStatus, ctClosureStatus, billing, emancipationStatus };
}
