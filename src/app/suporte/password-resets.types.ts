export interface PendingPasswordResetItem {
  id: string;
  userId: string;
  contactHint: string | null;
  requestedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}
