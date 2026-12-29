'use client';

import type { ClubMatchItem } from './types';
import { AthleteOriginBadge } from '@/components/athlete/athlete-origin-badge';
import { resolvePlayerAffiliation } from './gestor-match-display.logic';

interface MobilePlayerLineProps {
  player: ClubMatchItem['player1'];
  partner?: ClubMatchItem['player1Partner'];
}

export function ClubMatchMobilePlayerLine({ player, partner }: MobilePlayerLineProps) {
  const pAff = resolvePlayerAffiliation(player, Boolean(player.isClubAthlete));
  const partnerAff = partner ? resolvePlayerAffiliation(partner, Boolean(partner.isClubAthlete)) : null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span>{player.name}</span>
      {!pAff.isOwn && <AthleteOriginBadge kind={pAff.originKind} label={pAff.label} compact />}
      {partner && partnerAff && (
        <>
          <span className="text-xs font-normal text-telemetry-text-muted">/</span>
          <span>{partner.name}</span>
          {!partnerAff.isOwn && <AthleteOriginBadge kind={partnerAff.originKind} label={partnerAff.label} compact />}
        </>
      )}
    </div>
  );
}
