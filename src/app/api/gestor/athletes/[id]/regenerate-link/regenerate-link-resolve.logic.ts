import { NextResponse } from 'next/server';
import { provisionAthleteAccount } from '../../../athletes-provision.logic';
import { issueAthleteLink, issueGuardianNoticeForMinor } from './regenerate-link-issue.logic';

export async function resolveAthleteAndGuardianLinks(params: {
  ctId: string;
  issuedByUserId: string;
  player: any;
  minor: boolean;
  athleteActive: boolean;
  isConsented: boolean;
  shouldIssueGuardian: boolean;
  guardianStatus: { guardianActive: boolean; guardianName?: string | null };
}): Promise<NextResponse> {
  const { ctId, issuedByUserId, player, minor, athleteActive, isConsented, shouldIssueGuardian, guardianStatus } = params;
  let userId = player.userId;
  let userEmail = player.user?.email ?? null;
  if (!athleteActive && !userId) {
    const provisioned = await provisionAthleteAccount({ ctId, issuedByUserId, player });
    if (!provisioned.ok) {
      return NextResponse.json({ error: provisioned.error, message: provisioned.message }, { status: provisioned.status });
    }
    userId = provisioned.userId;
    userEmail = provisioned.email;
  }

  const athleteLink = !athleteActive && userId
    ? await issueAthleteLink({ ctId, userId, userEmail })
    : { token: '', expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) };

  let guardianNoticeToken: string | undefined;
  let guardianName = guardianStatus.guardianName;
  if (shouldIssueGuardian) {
    const notice = await issueGuardianNoticeForMinor({ ctId, playerId: player.id, issuedByUserId, expiresAt: athleteLink.expiresAt });
    guardianNoticeToken = notice.guardianNoticeToken;
    guardianName = notice.guardianName ?? guardianName;
  }

  return NextResponse.json({
    message: 'Link de acesso regenerado.',
    token: athleteLink.token,
    expiresAt: athleteLink.expiresAt,
    isMinor: minor,
    isConsented,
    athleteActive,
    guardianActive: minor ? guardianStatus.guardianActive : undefined,
    guardianNoticeToken,
    guardianName,
    minorName: player.name,
    playerId: player.id,
  });
}
