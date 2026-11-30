import type { ClubMatchItem } from './types';

export interface PlayerAffiliationInfo {
  isOwn: boolean;
  label: string;
}

interface PlayersCellProps {
  match: ClubMatchItem;
  isDoubles: boolean;
  p1Aff: PlayerAffiliationInfo;
  p2Aff: PlayerAffiliationInfo;
  p1PartnerAff: PlayerAffiliationInfo | null;
  p2PartnerAff: PlayerAffiliationInfo | null;
}

function renderSide(
  name: string,
  aff: PlayerAffiliationInfo,
  partnerName: string | undefined,
  partnerAff: PlayerAffiliationInfo | null,
) {
  return (
    <span className="flex items-center gap-1.5 flex-wrap whitespace-nowrap">
      <span className="truncate max-w-[140px]">{name}</span>
      <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold border border-telemetry-border/20 bg-telemetry-elevated/70 text-telemetry-text-muted shrink-0">{aff.label}</span>
      {partnerName && (
        <>
          <span className="text-telemetry-text-muted font-normal text-xs shrink-0">/</span>
          <span className="truncate max-w-[140px] shrink-0">{partnerName}</span>
          <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold border border-telemetry-border/20 bg-telemetry-elevated/70 text-telemetry-text-muted shrink-0">{partnerAff?.label}</span>
        </>
      )}
    </span>
  );
}

export function ClubMatchPlayersCell({
  match: m,
  isDoubles,
  p1Aff,
  p2Aff,
  p1PartnerAff,
  p2PartnerAff,
}: PlayersCellProps) {
  return (
    <td className="px-3 py-2.5 text-sm text-telemetry-text-primary font-medium max-w-[480px]">
      {isDoubles && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-telemetry-blue/20 text-telemetry-blue-light border border-telemetry-blue-light/30 shrink-0 mb-1 block">
          Duplas
        </span>
      )}
      <div className="flex items-center gap-2 flex-wrap">
        {renderSide(m.player1?.name || 'Jogador 1', p1Aff, m.player1Partner?.name, p1PartnerAff)}
        <span className="text-telemetry-text-muted font-normal text-xs shrink-0">vs</span>
        {renderSide(m.player2?.name || 'Jogador 2', p2Aff, m.player2Partner?.name, p2PartnerAff)}
      </div>
    </td>
  );
}
