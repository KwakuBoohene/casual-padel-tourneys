import { challengeForRound } from "@padel/shared";

import type { LiveTournamentState } from "../../../types/organizer/tournament";
import { ChallengeBanner } from "../challenges/ChallengeBanner";

interface LiveRoundChallengeSlotProps {
  tournament: Pick<LiveTournamentState, "challengesEnabled" | "roundChallenges">;
  roundNumber: number | null;
  onEdit: (roundNumber: number) => void;
}

/** Challenge banner (or "+ Add challenge") for the round on screen; nothing when the feature is off. */
export function LiveRoundChallengeSlot({ tournament, roundNumber, onEdit }: LiveRoundChallengeSlotProps) {
  if (!tournament.challengesEnabled || roundNumber === null) return null;
  return (
    <ChallengeBanner
      label={`ROUND ${roundNumber} CHALLENGE`}
      text={challengeForRound(tournament, roundNumber)}
      addLabel={`+ Add round ${roundNumber} challenge`}
      onEdit={() => onEdit(roundNumber)}
    />
  );
}
