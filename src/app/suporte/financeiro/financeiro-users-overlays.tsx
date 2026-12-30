'use client';

import type { FinancialUserItem } from './financeiro-types';
import { GerenciarIsencaoModal } from '../gerenciar-isencao-modal';
import { ExemptionDetailsDrawer } from '../exemption-details-drawer';

interface FinanceiroUsersOverlaysProps {
  inspectUser: FinancialUserItem | null;
  manageUser: FinancialUserItem | null;
  onCloseInspect: () => void;
  onCloseManage: () => void;
  onSwitchToManage: (user: FinancialUserItem) => void;
  onChanged: () => void;
}

function resolveTargetName(user: FinancialUserItem): string {
  return user.exemptionTargetType === 'CT' && user.clubName ? `Academia: ${user.clubName}` : user.name;
}

export function FinanceiroUsersOverlays({
  inspectUser, manageUser, onCloseInspect, onCloseManage, onSwitchToManage, onChanged,
}: FinanceiroUsersOverlaysProps) {
  return (
    <>
      {inspectUser && (
        <ExemptionDetailsDrawer
          open={Boolean(inspectUser)}
          targetType={inspectUser.exemptionTargetType ?? 'USER'}
          targetId={inspectUser.exemptionTargetId ?? inspectUser.id}
          targetName={resolveTargetName(inspectUser)}
          targetSubtitle={inspectUser.email}
          onClose={onCloseInspect}
          onManage={() => onSwitchToManage(inspectUser)}
        />
      )}
      {manageUser && (
        <GerenciarIsencaoModal
          open={Boolean(manageUser)}
          onOpenChange={(open) => !open && onCloseManage()}
          targetType={manageUser.exemptionTargetType ?? 'USER'}
          targetId={manageUser.exemptionTargetId ?? manageUser.id}
          targetName={resolveTargetName(manageUser)}
          onChanged={onChanged}
        />
      )}
    </>
  );
}
