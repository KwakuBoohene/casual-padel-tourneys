import { challengeForRound, maxChallengeRound } from "@padel/shared";

import type { ChallengeEditor } from "../../../hooks/organizer/live/useChallengeEditor";
import type { LiveTournamentState } from "../../../types/organizer/tournament";
import { ChallengeEditSheet } from "../challenges/ChallengeEditSheet";

import { LiveManageChallengesSheet } from "./LiveManageChallengesSheet";

interface LiveChallengeSheetsProps {
  tournament: LiveTournamentState;
  editor: ChallengeEditor;
  saving: boolean;
  onSave: (roundNumber: number, text: string | null) => Promise<boolean>;
}

export function LiveChallengeSheets({ tournament, editor, saving, onSave }: LiveChallengeSheetsProps) {
  const challengeFor = (roundNumber: number) =>
    challengeForRound({ ...tournament, challengesEnabled: true }, roundNumber);
  const maxRound = maxChallengeRound({
    mode: tournament.config.mode,
    roundNumbers: tournament.rounds.map((round) => round.roundNumber)
  });
  const editing = editor.editRound;
  const visible = Boolean(tournament.challengesEnabled);

  return (
    <>
      <LiveManageChallengesSheet
        visible={visible && editor.manageVisible && editing === null}
        maxRound={maxRound}
        challengeFor={challengeFor}
        onEditRound={editor.openEdit}
        onClose={editor.closeManage}
      />
      <ChallengeEditSheet
        visible={visible && editing !== null}
        title={editing ? `Round ${editing} challenge` : "Challenge"}
        initialText={editing ? challengeFor(editing) : null}
        saving={saving}
        onClose={editor.closeEdit}
        onSave={(text) => {
          if (editing === null) return;
          void onSave(editing, text).then((ok) => {
            if (ok) editor.closeEdit();
          });
        }}
      />
    </>
  );
}
