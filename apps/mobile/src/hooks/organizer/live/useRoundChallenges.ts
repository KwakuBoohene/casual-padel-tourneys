import { useSubmission } from "../../useSubmission";

import { apiPost } from "../../../api/client";

/**
 * Organizer mutations for per-round challenges (Americano / Mexicano). Responses carry the
 * full tournament, applied like every other live edit; the socket echoes it to viewers.
 */
export function useRoundChallenges<T>(params: {
  tournamentId: string | undefined;
  setErrorText: (value: string) => void;
  apply: (data: T) => void;
}) {
  const { saving: challengeSaving, run } = useSubmission();

  const post = async (path: string, body: Record<string, unknown>): Promise<boolean> => {
    const ok = await run(async () => {
      if (!params.tournamentId) return false;
      try {
        params.setErrorText("");
        const response = await apiPost<{ data: T }>(path, { tournamentId: params.tournamentId, ...body });
        params.apply(response.data);
        return true;
      } catch (error) {
        params.setErrorText((error as Error).message);
        return false;
      }
    });
    return ok ?? false;
  };

  const setChallengesEnabled = (enabled: boolean) => post("/tournaments/challenges/enabled", { enabled });

  const saveRoundChallenge = (roundNumber: number, text: string | null) =>
    post("/tournaments/challenges/round", { roundNumber, text });

  return { challengeSaving, setChallengesEnabled, saveRoundChallenge };
}
