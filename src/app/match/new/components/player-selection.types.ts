import type { Athlete } from '../types';
import type { SlotAffiliation, SlotAffiliationMap, SlotId } from '../slot-affiliation';

export interface PlayerSelectionProps {
  matchType?: 'SINGLES' | 'DOUBLES';
  onMatchTypeChange?: (type: 'SINGLES' | 'DOUBLES') => void;
  athletes: Athlete[];
  selectedP1: Athlete | null;
  selectedP2: Athlete | null;
  selectedP1Partner?: Athlete | null;
  selectedP2Partner?: Athlete | null;
  player1DropdownOpen: boolean;
  player2DropdownOpen: boolean;
  player1PartnerDropdownOpen?: boolean;
  player2PartnerDropdownOpen?: boolean;
  onToggleP1: () => void;
  onToggleP2: () => void;
  onToggleP1Partner?: () => void;
  onToggleP2Partner?: () => void;
  onSelectP1: (athlete: Athlete | null) => void;
  onSelectP2: (athlete: Athlete | null) => void;
  onSelectP1Partner?: (athlete: Athlete | null) => void;
  onSelectP2Partner?: (athlete: Athlete | null) => void;
  onCreateNewP1: () => void;
  onCreateNewP2: () => void;
  onCreateNewP1Partner?: () => void;
  onCreateNewP2Partner?: () => void;
  /** Afiliação por slot: 'OWN' filtra pelo CT e vincula novos atletas ao clube. */
  slotAffiliation?: SlotAffiliationMap;
  setSlotAffiliation?: (slot: SlotId, v: SlotAffiliation) => void;
  /** CT do "meu clube". Ausente => sem opção "Meu clube" nos slots. */
  ctId?: string | null;
  /** Quando verdadeiro (modo PARTICULAR/AVULSO), rótulos mudam para "Meu atleta"/"Outros". */
  isParticular?: boolean;
  /** IDs dos atletas vinculados ao treinador (modo PARTICULAR/AVULSO). */
  followedPlayerIds?: readonly string[];
  poolAthletes?: Athlete[];
  poolSearch?: string;
  onPoolSearchChange?: (q: string) => void;
  poolLoading?: boolean;
}
