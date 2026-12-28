'use client';

import { RequestUnlinkButton } from '@/components/account/request-unlink-button';

export interface ClubLinkOption {
  targetType: 'ATHLETE' | 'COACH';
  ctId: string;
  ctName: string;
  playerId?: string;
  membershipId?: string;
}

export function AccountDeletionClubLinks({ clubLinks }: { clubLinks: ClubLinkOption[] }) {
  return (
    <div className="space-y-2">
      {clubLinks.map((link) => (
        <div
          key={`${link.targetType}-${link.ctId}`}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-telemetry-border/20 p-2.5"
        >
          <span className="text-xs font-medium text-telemetry-text-primary">{link.ctName}</span>
          <RequestUnlinkButton
            ctId={link.ctId}
            targetType={link.targetType}
            playerId={link.playerId}
            membershipId={link.membershipId}
          />
        </div>
      ))}
    </div>
  );
}
