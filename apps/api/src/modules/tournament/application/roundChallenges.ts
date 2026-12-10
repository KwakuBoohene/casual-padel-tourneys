import { notFound } from "../../../shared/kernel/appError.js";
import type { TournamentState } from "../../../types/state.js";
import { assertChallengeRoundInRange } from "../domain/roundChallenges.js";
import { writeChallengesEnabled, writeRoundChallenge } from "../infrastructure/roundChallengeStore.js";
import { requireOrganizerTournament } from "./loadTournament.js";
import type { TournamentEvents, TournamentRepository } from "./ports.js";

type Deps = { repo: TournamentRepository; events: TournamentEvents };

/**
 * Challenge edits are labels, not schedule changes: they do not bump `version`, so an
 * organizer mid-score-entry never hits a spurious version conflict.
 */
async function reloadAndPublish(deps: Deps, tournamentId: string): Promise<TournamentState> {
  const tournament = await deps.repo.getById(tournamentId);
  if (!tournament) throw notFound("Tournament not found.");
  await deps.events.publish({
    type: "ROUND_CHALLENGES_UPDATED",
    tournamentId: tournament.id,
    payload: tournament
  });
  return tournament;
}

export async function setChallengesEnabled(
  deps: Deps,
  input: { tournamentId: string; organizerId: string; enabled: boolean }
): Promise<TournamentState> {
  await requireOrganizerTournament(deps.repo, input.tournamentId, input.organizerId);
  await writeChallengesEnabled(input.tournamentId, input.enabled);
  return reloadAndPublish(deps, input.tournamentId);
}

export async function setRoundChallenge(
  deps: Deps,
  input: { tournamentId: string; organizerId: string; roundNumber: number; text: string | null }
): Promise<TournamentState> {
  const tournament = await requireOrganizerTournament(deps.repo, input.tournamentId, input.organizerId);
  // Removing is always allowed so stale challenges beyond the last round can be cleared.
  if (input.text !== null) assertChallengeRoundInRange(tournament, input.roundNumber);
  await writeRoundChallenge(input.tournamentId, input.roundNumber, input.text);
  return reloadAndPublish(deps, input.tournamentId);
}
