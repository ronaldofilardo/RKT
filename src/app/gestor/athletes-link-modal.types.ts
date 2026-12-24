export interface AthleteLinkModalState {
  open: boolean;
  name: string;
  token: string;
  mode?: 'LINK' | 'ECA';
  playerId?: string;
  expiresAt?: string;
  isMinor?: boolean;
  isConsented?: boolean;
  athleteActive?: boolean;
  guardianActive?: boolean;
  guardianNoticeToken?: string;
  guardianName?: string;
}
