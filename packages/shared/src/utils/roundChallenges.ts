import type { RoundChallenge } from "../types/domain.js";

type ChallengeHost = {
  challengesEnabled?: boolean;
  roundChallenges?: RoundChallenge[];
};

/** Challenge text for a round, or null when the feature is off or the round has none. */
export function challengeForRound(host: ChallengeHost, roundNumber: number): string | null {
  if (!host.challengesEnabled) return null;
  return host.roundChallenges?.find((entry) => entry.roundNumber === roundNumber)?.text ?? null;
}

/**
 * Highest round an organizer may attach a challenge to. Mexicano rounds are generated one at a
 * time, so the next (not-yet-generated) round is allowed too.
 */
export function maxChallengeRound(input: { mode: string; roundNumbers: number[] }): number {
  const highest = input.roundNumbers.reduce((max, value) => Math.max(max, value), 0);
  if (input.mode === "MEXICANO") return highest + 1;
  return Math.max(highest, 1);
}

/** Visible challenges only (empty when the feature is off), sorted by round. */
export function visibleRoundChallenges(host: ChallengeHost): RoundChallenge[] {
  if (!host.challengesEnabled) return [];
  return [...(host.roundChallenges ?? [])].sort((a, b) => a.roundNumber - b.roundNumber);
}
