import { prisma } from "../../../../lib/prisma.js";
import type { KohTournamentHub } from "../../domain/types.js";
import { assertKohLive, getKohHub, requireKohTournament } from "./loadKohOps.js";

/** Text stamped onto a newly created KOH match: the live challenge, or null when off. */
export function kohChallengeStamp(row: {
  challengesEnabled: boolean;
  kohCurrentChallenge: string | null;
}): string | null {
  return row.challengesEnabled ? row.kohCurrentChallenge : null;
}

export async function loadKohChallengeStamp(tournamentId: string): Promise<string | null> {
  const row = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: { challengesEnabled: true, kohCurrentChallenge: true }
  });
  return row ? kohChallengeStamp(row) : null;
}

/**
 * Challenge edits are labels, not queue changes, so they do not bump `version`.
 * In-progress (uncompleted, unvoided) matches are re-stamped so the challenge just
 * announced applies to games on court now; completed matches keep their history.
 */
async function writeKohChallengeState(
  tournamentId: string,
  data: { challengesEnabled?: boolean; kohCurrentChallenge?: string | null }
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const updated = await tx.tournament.update({
      where: { id: tournamentId },
      data: { ...data, updatedAt: new Date() },
      select: { challengesEnabled: true, kohCurrentChallenge: true }
    });
    await tx.kohMatch.updateMany({
      where: { court: { tournamentId }, completed: false, voidedAt: null },
      data: { challengeText: kohChallengeStamp(updated) }
    });
  });
}

export async function setKohChallenge(
  tournamentId: string,
  organizerId: string,
  text: string | null
): Promise<KohTournamentHub> {
  const row = await requireKohTournament(tournamentId, organizerId);
  assertKohLive(row);
  await writeKohChallengeState(tournamentId, { kohCurrentChallenge: text });
  return getKohHub(tournamentId, organizerId);
}

export async function setKohChallengesEnabled(
  tournamentId: string,
  organizerId: string,
  enabled: boolean
): Promise<KohTournamentHub> {
  const row = await requireKohTournament(tournamentId, organizerId);
  assertKohLive(row);
  await writeKohChallengeState(tournamentId, { challengesEnabled: enabled });
  return getKohHub(tournamentId, organizerId);
}
