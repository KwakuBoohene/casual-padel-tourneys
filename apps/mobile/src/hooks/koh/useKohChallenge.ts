import { useState } from "react";

import { apiPost } from "../../api/client";
import type { KohTournamentHub } from "../../types/koh/create";
import { useSubmission } from "../useSubmission";

/** KOH live "current challenge": toggle, set / change / clear, plus the editor sheet state. */
export function useKohChallenge(params: {
  hub: KohTournamentHub;
  setHub: (hub: KohTournamentHub) => void;
  setErrorText: (value: string) => void;
}) {
  const { saving, run } = useSubmission();
  const [editOpen, setEditOpen] = useState(false);

  const post = async (path: string, body: Record<string, unknown>): Promise<boolean> => {
    const ok = await run(async () => {
      try {
        params.setErrorText("");
        const response = await apiPost<{ data: KohTournamentHub }>(path, body);
        params.setHub(response.data);
        return true;
      } catch (error) {
        params.setErrorText((error as Error).message);
        return false;
      }
    });
    return ok ?? false;
  };

  const base = `/koh/tournaments/${params.hub.id}`;
  return {
    enabled: Boolean(params.hub.challengesEnabled),
    text: params.hub.currentChallenge ?? null,
    saving,
    editOpen,
    openEdit: () => setEditOpen(true),
    closeEdit: () => setEditOpen(false),
    toggle: (enabled: boolean) => void post(`${base}/challenges/enabled`, { enabled }),
    save: (text: string | null) =>
      void post(`${base}/challenge`, { text }).then((saved) => {
        if (saved) setEditOpen(false);
      })
  };
}

export type KohChallengeControls = ReturnType<typeof useKohChallenge>;
