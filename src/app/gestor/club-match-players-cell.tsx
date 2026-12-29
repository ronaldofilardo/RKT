import type { ClubMatchItem } from './types';
import type { AthleteOriginKind } from '@/core/athlete/athlete-origin';
import { AthleteOriginBadge } from '@/components/athlete/athlete-origin-badge';

export interface PlayerAffiliationInfo {
  isOwn: boolean;
  isAvulso?: boolean;
  originKind?: AthleteOriginKind;
  label: string;
}

interface PlayersCellProps {
  match: ClubMatchItem;
  isDoubles?: boolean;
  p1Aff: PlayerAffiliationInfo;
  p2Aff: PlayerAffiliationInfo;
  p1PartnerAff: PlayerAffiliationInfo | null;
  p2PartnerAff: PlayerAffiliationInfo | null;
}

function PlayerTag({ name, aff }: { name: string; aff: PlayerAffiliationInfo }) {
  const kind: AthleteOriginKind = aff.originKind ?? (aff.isOwn ? 'OWN_CLUB' : aff.isAvulso ? 'AVULSO' : 'INDEPENDENT');
  return (
    <span className="inline-flex items-center gap-1 min-w-0" title={`${name} (${aff.label})`}>
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${aff.isOwn ? 'bg-telemetry-volt' : 'bg-telemetry-text-muted/50'}`}
        aria-label={aff.label}
      />
      <span className="truncate max-w-[130px]">{name}</span>
      {!aff.isOwn && <AthleteOriginBadge kind={kind} label={aff.label} compact />}
    </span>
  );
}

function renderSide(
  name: string,
  aff: PlayerAffiliationInfo,
  partnerName: string | undefined,
  partnerAff: PlayerAffiliationInfo | null,
) {
  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
      <PlayerTag name={name} aff={aff} />
      {partnerName && partnerAff && (
        <>
          <span className="text-telemetry-text-muted font-normal text-xs shrink-0">/</span>
          <PlayerTag name={partnerName} aff={partnerAff} />
        </>
      )}
    </div>
  );
}

export function ClubMatchPlayersCell({
  match: m,
  p1Aff,
  p2Aff,
  p1PartnerAff,
  p2PartnerAff,
}: PlayersCellProps) {
  return (
    <td className="px-3 py-2 text-xs sm:text-sm text-telemetry-text-primary font-medium max-w-[340px]">
      <div className="flex flex-col gap-0.5 leading-tight">
        {renderSide(m.player1?.name || 'Jogador 1', p1Aff, m.player1Partner?.name, p1PartnerAff)}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-telemetry-text-muted font-normal text-[11px] shrink-0">vs</span>
          {renderSide(m.player2?.name || 'Jogador 2', p2Aff, m.player2Partner?.name, p2PartnerAff)}
        </div>
      </div>
    </td>
  );
}
