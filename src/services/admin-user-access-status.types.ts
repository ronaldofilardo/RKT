export type AdminUserAccessStatus =
  | 'ACTIVE'
  | 'USER_INACTIVE'
  | 'CLUB_CLOSED_BLOCKED'
  | 'CLUB_SUSPENDED_BLOCKED'
  | 'CLUB_CLOSED_PERSONAL_KEPT'
  | 'COACH_CANCELED_PERSONAL_KEPT'
  | 'PAST_DUE'
  | 'EXPIRED';

export interface AccessStatusSource {
  isActive: boolean;
  memberships?: Array<{
    kind: string;
    preset?: string | null;
    status: string;
    ctId?: string | null;
    ct?: {
      name: string;
      status?: string | null;
      closureStatus?: string | null;
      subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }>;
    } | null;
  }> | null;
  coachAthleteLinks?: Array<{ id?: string }> | null;
  athleteProfile?: {
    id: string;
    club?: string | null;
    playerCts?: Array<{
      status: string;
      ct?: { name: string; status?: string | null; closureStatus?: string | null } | null;
    }> | null;
    coachAthleteLinks?: Array<{
      coach?: {
        name: string;
        isActive: boolean;
        subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }>;
      } | null;
    }> | null;
  } | null;
  subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }> | null;
}
