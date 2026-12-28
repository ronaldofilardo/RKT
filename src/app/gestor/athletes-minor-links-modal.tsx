'use client';

import { Modal } from '@/components/ui/modal';
import { AthletesMinorConsentPending } from './athletes-minor-consent-pending';
import { AthletesMinorLinksActive } from './athletes-minor-links-active';

interface AthletesMinorLinksModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  minorName: string;
  token: string;
  guardianNoticeToken?: string;
  guardianName?: string;
  expiresAt?: string;
  isConsented?: boolean;
  athleteActive?: boolean;
  guardianActive?: boolean;
  mode?: 'LINK' | 'ECA';
}

export function AthletesMinorLinksModal({
  open, onOpenChange, minorName, token, guardianNoticeToken,
  guardianName, expiresAt, isConsented = false, athleteActive = false, guardianActive = false, mode = 'LINK',
}: AthletesMinorLinksModalProps) {
  if (!open) return null;
  const showActiveLinks = isConsented && mode !== 'ECA';

  return (
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
      title={showActiveLinks ? 'Links de Acesso e Comunicação' : 'Consentimento do Responsável (ECA)'}
      size="lg"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 -mt-2">
          <span className="text-xs font-semibold text-telemetry-blue-light">Atleta menor de idade</span>
          {isConsented ? (
            <span className="text-[11px] bg-telemetry-volt/15 text-telemetry-volt font-semibold px-2 py-0.5 rounded-full">Consentimento confirmado</span>
          ) : (
            <span className="text-[11px] bg-telemetry-alert/15 text-telemetry-alert font-semibold px-2 py-0.5 rounded-full">Autorização pendente</span>
          )}
        </div>

        {showActiveLinks ? (
          <AthletesMinorLinksActive
            minorName={minorName} token={token} guardianNoticeToken={guardianNoticeToken}
            guardianName={guardianName} expiresAt={expiresAt}
            athleteActive={athleteActive} guardianActive={guardianActive}
            onClose={() => onOpenChange(false)}
          />
        ) : (
          <AthletesMinorConsentPending
            guardianName={guardianName} guardianNoticeToken={guardianNoticeToken ?? ''}
            expiresAt={expiresAt} onClose={() => onOpenChange(false)}
          />
        )}
      </div>
    </Modal>
  );
}
