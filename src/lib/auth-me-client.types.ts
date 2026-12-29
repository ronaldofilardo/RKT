import type { SessionContextOption } from '@/app/api/auth/login/login-contexts.logic';
import type { AthleteEmancipationState } from '@/core/access/athlete-emancipation.logic';
import type { BillingAccountState } from '@/types/billing';

export interface AuthMePayload {
  user?: {
    id?: string;
    name: string;
    role: string;
    cpf?: string | null;
    mustChangePassword: boolean;
    onboardedAt?: string | null;
  };
  athlete?: { playerId: string; ctIds: string[]; isMinor: boolean } | null;
  athletePlayerId?: string;
  canOperate?: boolean;
  isGuardian?: boolean;
  availableAreas?: Array<{ code: string; label: string; home: string; prefix?: string }>;
  memberships?: Array<{ kind: string; ctId: string | null; status: string; ct?: { name: string } | null }>;
  activeContextId?: string | null;
  activeArea?: string | null;
  ctStatus?: 'ACTIVE' | 'SUSPENDED' | null;
  ctClosureStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  followedPlayerIds?: string[];
  availableContexts?: SessionContextOption[];
  billing?: BillingAccountState | null;
  emancipationStatus?: AthleteEmancipationState | null;
  personalDataReadOnlyReason?: 'MINOR' | 'CLUB_ONLY' | null;
}
