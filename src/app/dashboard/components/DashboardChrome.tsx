'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { buildMenu } from '@/core/access/menu';
import { menuContextFromMe } from '@/core/access/menu-context';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import { useActiveArea, useAreaPath } from '@/hooks/use-area-path';
import { DashboardTopBar } from './DashboardTopBar';
import { DashboardSidebar } from './DashboardSidebar';
import { getDefaultMenuContext, mapMenuSectionsToSidebar } from './dashboard-menu.logic';
import { CoachEcaGuard } from '@/components/coach/coach-eca-guard';
import type { AuthMePayload } from '@/lib/auth-me-client';
import type { DashboardView } from '../dashboard.types';
import { useDashboardChromeSession } from './use-dashboard-chrome-session';

interface DashboardChromeProps {
  user?: { name: string; role: string } | null;
  navigateToTarget?: (view: DashboardView) => void;
  title?: string;
  onLogout?: () => void;
  onContextSwitched?: () => void;
  showMenu?: boolean;
  showLogout?: boolean;
  onBack?: () => void;
  showBackButton?: boolean;
  maxWidthClass?: string;
  /** Payload de /api/auth/me já carregado pela página; evita uma nova consulta. */
  initialMe?: AuthMePayload | null;
}

export function DashboardChrome({
  user, navigateToTarget, title, onLogout, onContextSwitched,
  showMenu = true, showLogout = true, onBack, showBackButton, maxWidthClass, initialMe,
}: DashboardChromeProps) {
  const router = useRouter();
  const toAreaPath = useAreaPath();
  const activeArea = useActiveArea();
  const [menuOpen, setMenuOpen] = useState(false);

  const { meData, refreshMe, logoutConfirmOpen, setLogoutConfirmOpen, loggingOut, endSession, confirmLogout } =
    useDashboardChromeSession(initialMe, onLogout, onContextSwitched);

  const resolvedName = user?.name || meData?.user?.name || '';
  const resolvedRole = user?.role || meData?.user?.role || '';
  const currentUser = (resolvedName || resolvedRole) ? { name: resolvedName, role: resolvedRole } : null;

  const sections = useMemo(() => {
    const ctx = (meData && meData.user)
      ? menuContextFromMe(meData, activeArea)
      : getDefaultMenuContext(currentUser?.role);
    const rawSections = buildMenu(ctx);
    return mapMenuSectionsToSidebar(rawSections, {
      navigateToTarget, routerPush: (href) => router.push(toAreaPath(href) as any), endSession,
    });
  }, [meData, currentUser?.role, navigateToTarget, router, endSession, toAreaPath, activeArea]);

  const isParticularCoach = activeArea === 'TREINADOR_AVULSO'
    || (
      meData?.activeContextId === 'PARTICULAR'
      && Boolean(meData?.memberships?.some((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE'))
    );

  return (
    <>
      <DashboardTopBar
        menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={currentUser} title={title}
        onLogout={endSession} showMenuButton={showMenu} showLogout={showLogout}
        onBack={onBack} showBackButton={showBackButton} maxWidthClass={maxWidthClass}
      />
      {showMenu && (
        <DashboardSidebar
          menuOpen={menuOpen} setMenuOpen={setMenuOpen} sections={sections}
          activeContextId={meData?.activeContextId} availableContexts={meData?.availableContexts}
          onContextSwitched={refreshMe}
        />
      )}
      <CoachEcaGuard isParticular={isParticularCoach} />
      {!onLogout && (
        <ConfirmAlertDialog
          open={logoutConfirmOpen} title="Sair?" description="Deseja realmente sair?" confirmLabel="Sair"
          loading={loggingOut} loadingLabel="Saindo..."
          onConfirm={confirmLogout} onCancel={() => { if (!loggingOut) setLogoutConfirmOpen(false); }}
        />
      )}
    </>
  );
}
