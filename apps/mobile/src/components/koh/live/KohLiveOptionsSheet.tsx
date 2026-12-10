import { View } from "react-native";

import { BottomSheet, OptionRow } from "../../sheets";
import { spacing } from "../../../theme";
import type { KohChallengeControls } from "../../../hooks/koh/useKohChallenge";
import { CareerOptInRow } from "../../organizer/create/CareerOptInRow";
import { ChallengeToggleRow } from "../../organizer/challenges/ChallengeToggleRow";

interface KohLiveOptionsSheetProps {
  visible: boolean;
  ended: boolean;
  onClose: () => void;
  onRank: () => void;
  onRename: () => void;
  onEnd: () => void;
  onHome: () => void;
  contributeToCareerLeaderboard: boolean;
  careerSaving: boolean;
  onSetContributeToCareerLeaderboard: (value: boolean) => void;
  challenge: KohChallengeControls;
}

/**
 * Everything that is not scoring, swapping or sharing. Mirrors the Americano / Mexicano options
 * sheet so the live screens behave the same way across modes.
 */
export function KohLiveOptionsSheet(props: KohLiveOptionsSheetProps) {
  const run = (action: () => void) => () => {
    props.onClose();
    action();
  };

  return (
    <BottomSheet visible={props.visible} title="Options" onDismiss={props.onClose}>
      <View style={{ gap: spacing.sm }}>
        <CareerOptInRow
          value={props.contributeToCareerLeaderboard}
          disabled={props.careerSaving}
          onChange={props.onSetContributeToCareerLeaderboard}
        />
        <ChallengeToggleRow
          value={props.challenge.enabled}
          disabled={props.challenge.saving || props.ended}
          onChange={props.challenge.toggle}
          helper={
            props.challenge.enabled
              ? "One live challenge for every court. Change it any time."
              : "Add a live twist, e.g. underhand serves for the next 15 minutes."
          }
        />
        <OptionRow
          label="Rankings"
          detail="Court standings and ladder"
          onPress={run(props.onRank)}
        />
        <OptionRow
          label="Edit players"
          detail={props.ended ? "Not available after the night ends" : "Rename or replace a partner"}
          disabled={props.ended}
          onPress={run(props.onRename)}
        />
        {!props.ended ? (
          <OptionRow
            label="End night"
            detail="Lock results"
            emphasized
            onPress={run(props.onEnd)}
          />
        ) : null}
        <OptionRow label="Home" detail="Back to tournaments" onPress={run(props.onHome)} />
      </View>
    </BottomSheet>
  );
}
