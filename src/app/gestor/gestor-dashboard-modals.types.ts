import type { MemberType, ClubMatchItem, CoachItem } from './types';

export interface GestorDashboardModalsProps {
  cadastroOpen: boolean;
  setCadastroOpen: (open: boolean) => void;
  cadastroType: MemberType;
  newAthleteOpen: boolean;
  setNewAthleteOpen: (open: boolean) => void;
  gestorCtId: string | null;
  matchToAssign: ClubMatchItem | null;
  setMatchToAssign: (m: ClubMatchItem | null) => void;
  matchToEdit: ClubMatchItem | null;
  setMatchToEdit: (m: ClubMatchItem | null) => void;
  matchToFinish: ClubMatchItem | null;
  setMatchToFinish: (m: ClubMatchItem | null) => void;
  matchToDelete: ClubMatchItem | null;
  setMatchToDelete: (m: ClubMatchItem | null) => void;
  coaches: CoachItem[];
  fetchCoachesData: () => Promise<void>;
  fetchAthletesData: () => Promise<void>;
  fetchMatchesData: () => Promise<void>;
  onRemoveMatch?: (id: string) => void;
}
