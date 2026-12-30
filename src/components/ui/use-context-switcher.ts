'use client';

import { useState } from 'react';
import { purgeOfflineCaches } from '@/lib/offline-storage-purge';
import { refreshAuthMe } from '@/lib/auth-me-client';
import { activateCoachParticularContext, switchSessionContext } from './context-switcher.api';

interface UseContextSwitcherOptions {
  activeContextId?: string | null;
  onContextSwitched?: () => void;
}

export function useContextSwitcher({ activeContextId, onContextSwitched }: UseContextSwitcherOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchingTargetId, setSwitchingTargetId] = useState<string | null>(null);

  async function handleSwitch(contextId: string) {
    if (isSwitching) return;
    if (contextId === activeContextId) {
      setIsOpen(false);
      return;
    }
    setSwitchingTargetId(contextId);
    setIsSwitching(true);
    try {
      const result = await switchSessionContext(contextId);
      if (result.ok) {
        setIsOpen(false);
        await purgeOfflineCaches();
        if (result.targetUrl && typeof window !== 'undefined') {
          window.location.href = result.targetUrl;
        } else if (onContextSwitched) {
          void refreshAuthMe();
          onContextSwitched();
        } else {
          window.location.reload();
        }
      }
    } finally {
      setIsSwitching(false);
      setSwitchingTargetId(null);
    }
  }

  async function handleActivateParticular() {
    if (isSwitching) return;
    setSwitchingTargetId('PARTICULAR');
    setIsSwitching(true);
    try {
      if (await activateCoachParticularContext()) await handleSwitch('PARTICULAR');
    } finally {
      setIsSwitching(false);
      setSwitchingTargetId(null);
    }
  }

  return { isOpen, setIsOpen, isSwitching, switchingTargetId, handleSwitch, handleActivateParticular };
}
