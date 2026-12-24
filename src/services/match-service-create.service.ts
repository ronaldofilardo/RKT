import { prisma } from "@/lib/prisma";
import type { PrismaClient } from "@prisma/client";
import type { CreateMatchInput } from "@/schemas/contracts";
import { assertPublicMatchGuards } from "./match-template-guards.logic";
import { assertCreateMatchEcaGuards } from "./match-create-eca-guard.logic";
import {
  validateCreateMatchPlayers,
  warnMissingCreator,
  buildCreateMatchData,
} from "./match-service-create.logic";

export async function createMatch(
  data: CreateMatchInput,
  createdByUserId?: string,
  tx?: Parameters<Parameters<PrismaClient['$transaction']>[0]>[0],
) {
  validateCreateMatchPlayers(data);
  warnMissingCreator(createdByUserId);

  const client = tx ?? prisma;
  const playerIds = [data.player1Id, data.player2Id, data.player1PartnerId, data.player2PartnerId];
  await assertCreateMatchEcaGuards(client, {
    visibility: data.visibility,
    eventScope: data.eventScope,
    isPublicTemplate: data.isPublicTemplate,
    playerIds,
  });

  if (data.eventScope === 'PUBLIC' || data.isPublicTemplate) {
    await assertPublicMatchGuards({ createdByUserId, playerIds });
  }

  const matchData = buildCreateMatchData(data, createdByUserId);

  return client.match.create({
    data: matchData,
    include: { player1: true, player2: true },
  });
}
