import { prisma } from '@/lib/prisma';

async function hasSubscriptionOwnership(
  sub: { userId: string | null; ctId: string | null; playerId: string | null },
  userId: string,
  role?: string | null,
): Promise<boolean> {
  if (role === 'ADMIN' || sub.userId === userId) return true;
  if (sub.ctId) {
    const member = await prisma.membership.findFirst({
      where: { userId, ctId: sub.ctId, kind: 'GESTOR', status: 'ACTIVE' },
      select: { id: true },
    });
    if (member) return true;
  }
  if (sub.playerId) {
    const [guardian, selfPlayer] = await Promise.all([
      prisma.guardianLink.findFirst({
        where: { guardianUserId: userId, playerId: sub.playerId, status: 'ACTIVE', revokedAt: null },
        select: { id: true },
      }),
      prisma.player.findFirst({
        where: { id: sub.playerId, userId },
        select: { id: true },
      }),
    ]);
    if (guardian || selfPlayer) return true;
  }
  return false;
}

export async function checkPixPaymentStatus(
  subscriptionId: string,
  userId: string,
  role?: string | null,
) {
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    select: {
      userId: true,
      ctId: true,
      playerId: true,
      status: true,
      invoices: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { status: true, paidAt: true },
      },
    },
  });

  if (!subscription) return null;
  const allowed = await hasSubscriptionOwnership(subscription, userId, role);
  if (!allowed) return 'FORBIDDEN' as const;

  const invoice = subscription.invoices[0];
  const invoiceStatus = invoice?.status ?? 'PENDING';
  const isPaid =
    subscription.status === 'ACTIVE' ||
    invoiceStatus === 'CONFIRMED' ||
    invoiceStatus === 'RECEIVED';
  const isTerminalFailure =
    !isPaid && (
      subscription.status === 'CANCELED' ||
      subscription.status === 'INACTIVE' ||
      invoiceStatus === 'OVERDUE' ||
      invoiceStatus === 'REFUNDED' ||
      invoiceStatus === 'DELETED'
    );

  return {
    subscriptionStatus: subscription.status,
    invoiceStatus,
    isPaid,
    isTerminalFailure,
    terminalReason: isTerminalFailure ? (subscription.status === 'CANCELED' ? 'CANCELED' : invoiceStatus) : null,
  };
}
