import { maxChallengeRound } from "@padel/shared";

import { validation } from "../../../shared/kernel/appError.js";
import type { TournamentState } from "../../../types/state.js";

/** Rejects round numbers past the last round (or the next Mexicano round). */
export function assertChallengeRoundInRange(state: TournamentState, roundNumber: number): void {
  const max = maxChallengeRound({
    mode: state.config.mode,
    roundNumbers: state.rounds.map((round) => round.roundNumber)
  });
  if (roundNumber < 1 || roundNumber > max) {
    throw validation(`Round ${roundNumber} is out of range (1–${max}).`);
  }
}
