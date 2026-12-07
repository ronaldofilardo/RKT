'use client';

import type { SelectablePlayer } from './ServerSelectionModal';
import type { DoublesSetup } from '@/schemas/contracts';
import { useDoublesServerSelection } from './use-doubles-server-selection';
import { DoublesModalFrame } from './doubles-modal-frame';
import { DoublesConfirmButton } from './doubles-confirm-button';
import { DoublesInitialFormationBody } from '@/components/scoring/doubles-initial-formation-body';

interface DoublesServerSelectionModalProps {
  isOpen: boolean;
  selectedP1: SelectablePlayer | null;
  selectedP1Partner: SelectablePlayer | null;
  selectedP2: SelectablePlayer | null;
  selectedP2Partner: SelectablePlayer | null;
  startingMatch: boolean;
  onConfirmDoublesSetup: (initialServerId: string, setup: DoublesSetup) => void;
  onClose: () => void;
}

export function DoublesServerSelectionModal({
  isOpen, selectedP1, selectedP1Partner, selectedP2, selectedP2Partner,
  startingMatch, onConfirmDoublesSetup, onClose,
}: DoublesServerSelectionModalProps) {
  const {
    servingSide, setServingSide, activeFirstServerP1, activeFirstServerP2,
    activeReceiveDeuceP1, activeReceiveDeuceP2, setFirstServerP1, setFirstServerP2,
    setReceiveDeuceP1, setReceiveDeuceP2, buildConfirmation,
  } = useDoublesServerSelection({ selectedP1, selectedP1Partner, selectedP2, selectedP2Partner });

  if (!isOpen || !selectedP1 || !selectedP1Partner || !selectedP2 || !selectedP2Partner) return null;

  const isP1Serving = servingSide === 'player1';
  const activeServerId = isP1Serving ? activeFirstServerP1 : activeFirstServerP2;
  const activeReceiverDeuceId = isP1Serving ? activeReceiveDeuceP2 : activeReceiveDeuceP1;

  const handleConfirm = () => {
    const { initialServerId, setup } = buildConfirmation();
    onConfirmDoublesSetup(initialServerId, setup);
  };

  return (
    <DoublesModalFrame
      onClose={onClose}
      preventClose={startingMatch}
      title="Formação Inicial de Duplas"
      subtitle="Defina quem saca no primeiro game do início do set."
    >
      <div className="mb-5">
        <DoublesInitialFormationBody
          servingSide={servingSide}
          onServingSideChange={setServingSide}
          p1={{ id: selectedP1.id || '', name: selectedP1.name }}
          p1Partner={{ id: selectedP1Partner.id || '', name: selectedP1Partner.name }}
          p2={{ id: selectedP2.id || '', name: selectedP2.name }}
          p2Partner={{ id: selectedP2Partner.id || '', name: selectedP2Partner.name }}
          activeServerId={activeServerId}
          onSelectServer={isP1Serving ? setFirstServerP1 : setFirstServerP2}
          activeReceiverDeuceId={activeReceiverDeuceId}
          onSelectReceiverDeuce={isP1Serving ? setReceiveDeuceP2 : setReceiveDeuceP1}
        />
      </div>
      <DoublesConfirmButton startingMatch={startingMatch} onConfirm={handleConfirm} onCancel={onClose} />
    </DoublesModalFrame>
  );
}
