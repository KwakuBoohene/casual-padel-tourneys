import { prisma } from "../../../lib/prisma.js";

/** Challenges live outside the round aggregate so `save()` (which rebuilds rounds) never drops them. */
export async function writeChallengesEnabled(tournamentId: string, enabled: boolean): Promise<void> {
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { challengesEnabled: enabled, updatedAt: new Date() }
  });
}

export async function writeRoundChallenge(
  tournamentId: string,
  roundNumber: number,
  text: string | null
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (text === null) {
      await tx.roundChallenge.deleteMany({ where: { tournamentId, roundNumber } });
    } else {
      await tx.roundChallenge.upsert({
        where: { tournamentId_roundNumber: { tournamentId, roundNumber } },
        create: { tournamentId, roundNumber, text },
        update: { text }
      });
    }
    await tx.tournament.update({ where: { id: tournamentId }, data: { updatedAt: new Date() } });
  });
}
