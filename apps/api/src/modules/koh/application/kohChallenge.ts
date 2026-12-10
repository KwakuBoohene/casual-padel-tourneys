import type { KohTournamentHub } from "../domain/types.js";
import type { KohModuleDeps } from "./ports.js";

async function publishHub(deps: KohModuleDeps, hub: KohTournamentHub): Promise<KohTournamentHub> {
  await deps.events.publish({ type: "KOH_CHALLENGE_UPDATED", tournamentId: hub.id, payload: hub });
  return hub;
}

export async function setKohChallenge(
  deps: KohModuleDeps,
  input: { tournamentId: string; organizerId: string; text: string | null }
): Promise<KohTournamentHub> {
  const hub = await deps.repo.setChallenge(input.tournamentId, input.organizerId, input.text);
  return publishHub(deps, hub);
}

export async function setKohChallengesEnabled(
  deps: KohModuleDeps,
  input: { tournamentId: string; organizerId: string; enabled: boolean }
): Promise<KohTournamentHub> {
  const hub = await deps.repo.setChallengesEnabled(input.tournamentId, input.organizerId, input.enabled);
  return publishHub(deps, hub);
}
