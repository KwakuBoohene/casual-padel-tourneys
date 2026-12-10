import { View } from "react-native";

import { BottomSheet, OptionRow } from "../../sheets";
import { TournamentConfigSummaryPanel } from "../TournamentConfigSummaryPanel";
import { spacing } from "../../../theme";
import { CareerOptInRow } from "../create/CareerOptInRow";
import { ChallengeToggleRow } from "../challenges/ChallengeToggleRow";
import type { ConfigSummaryRow } from "../../../utilities/organizer/tournamentConfigSummary";
import { finishOptionDetail } from "../../../utilities/organizer/closeTournamentCopy";

interface LiveTournamentOptionsSheetProps {
  visible: boolean;
  canAdjustCourts: boolean;
  canFinish: boolean;
  unfinishedMatchCount: number;
  isMexicano: boolean;
  isTournamentCompleted: boolean;
  isEditingCompletedTournament: boolean;
  allowEditAfterComplete: boolean;
  endedAt?: string | null;
  configRows: ConfigSummaryRow[];
  linkCopied: boolean;
  onClose: () => void;
  onCopyShareLink: () => void;
  onOpenRenamePlayers: () => void;
  onOpenAdjustCourts: () => void;
  onOpenAddPendingPlayer: () => void;
  onOpenEditGame: () => void;
  onOpenFinishConfirm: () => void;
  onBackToList: () => void;
  contributeToCareerLeaderboard: boolean;
  careerSaving: boolean;
  onSetContributeToCareerLeaderboard: (value: boolean) => void;
  challenges: {
    enabled: boolean;
    saving: boolean;
    count: number;
    onToggle: (value: boolean) => void;
    onManage: () => void;
  };
}

export function LiveTournamentOptionsSheet(props: LiveTournamentOptionsSheetProps) {
  const showFinishInOptions = !props.isTournamentCompleted || props.isMexicano;
  const canEditGame =
    props.allowEditAfterComplete &&
    props.isTournamentCompleted &&
    !props.isEditingCompletedTournament &&
    !props.endedAt;

  return (
    <BottomSheet visible={props.visible} title="Options" onDismiss={props.onClose}>
      <View style={{ gap: spacing.sm }}>
        <TournamentConfigSummaryPanel rows={props.configRows} />
        <CareerOptInRow
          value={props.contributeToCareerLeaderboard}
          disabled={props.careerSaving}
          onChange={props.onSetContributeToCareerLeaderboard}
        />
        <ChallengeToggleRow
          value={props.challenges.enabled}
          disabled={props.challenges.saving}
          onChange={props.challenges.onToggle}
          helper={
            props.challenges.enabled
              ? "Round challenges show here and on the viewer link."
              : "Add a fun twist to any round, e.g. non-dominant hand."
          }
        />
        {props.challenges.enabled ? (
          <OptionRow
            label="Manage challenges"
            detail={props.challenges.count > 0 ? `${props.challenges.count} round(s) with a challenge` : "Set per round"}
            onPress={() => {
              props.onClose();
              props.challenges.onManage();
            }}
          />
        ) : null}
        <OptionRow
          label={props.linkCopied ? "Link copied" : "Copy viewer link"}
          detail="Spectators · read-only"
          onPress={props.onCopyShareLink}
        />
        <OptionRow
          label="Rename players"
          detail="Fix names mid-event"
          onPress={() => {
            props.onClose();
            props.onOpenRenamePlayers();
          }}
        />
        {props.canAdjustCourts ? (
          <OptionRow
            label="Adjust courts"
            detail="Recalculate remaining"
            onPress={() => {
              props.onClose();
              props.onOpenAdjustCourts();
            }}
          />
        ) : null}
        {!props.isMexicano ? (
          <OptionRow
            label="Add pending player"
            detail="Late arrival"
            onPress={() => {
              props.onClose();
              props.onOpenAddPendingPlayer();
            }}
          />
        ) : null}
        {props.allowEditAfterComplete && props.isTournamentCompleted ? (
          <OptionRow
            label="Edit game"
            detail={
              props.endedAt
                ? "Unavailable after finish"
                : props.isEditingCompletedTournament
                  ? "Already editing scores"
                  : "Fix scores before finishing"
            }
            disabled={!canEditGame}
            onPress={() => {
              props.onClose();
              props.onOpenEditGame();
            }}
          />
        ) : null}
        {showFinishInOptions ? (
          <OptionRow
            label={props.isMexicano ? "End night" : "Finish tournament"}
            detail={finishOptionDetail(props.canFinish, props.unfinishedMatchCount)}
            emphasized
            disabled={!props.canFinish}
            onPress={() => {
              props.onClose();
              props.onOpenFinishConfirm();
            }}
          />
        ) : null}
        <OptionRow
          label="Home"
          detail="Back to tournaments"
          onPress={() => {
            props.onClose();
            props.onBackToList();
          }}
        />
      </View>
    </BottomSheet>
  );
}
