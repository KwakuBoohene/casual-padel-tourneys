import { useState } from "react";

/** Which challenge sheet is open: the per-round editor and/or the "manage all" list. */
export function useChallengeEditor() {
  const [editRound, setEditRound] = useState<number | null>(null);
  const [manageVisible, setManageVisible] = useState(false);
  return {
    editRound,
    manageVisible,
    openEdit: (roundNumber: number) => setEditRound(roundNumber),
    closeEdit: () => setEditRound(null),
    openManage: () => setManageVisible(true),
    closeManage: () => setManageVisible(false)
  };
}

export type ChallengeEditor = ReturnType<typeof useChallengeEditor>;
