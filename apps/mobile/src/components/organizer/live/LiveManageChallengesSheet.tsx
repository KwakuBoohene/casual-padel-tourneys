import { ScrollView, View } from "react-native";

import { BottomSheet, OptionRow, SheetButton } from "../../sheets";
import { spacing } from "../../../theme";

interface LiveManageChallengesSheetProps {
  visible: boolean;
  /** Rounds 1..maxRound are listed (Mexicano includes the not-yet-generated next round). */
  maxRound: number;
  challengeFor: (roundNumber: number) => string | null;
  onEditRound: (roundNumber: number) => void;
  onClose: () => void;
}

/** Every round with its challenge (or "No challenge"); tap a row to add / edit / remove. */
export function LiveManageChallengesSheet(props: LiveManageChallengesSheetProps) {
  const rounds = Array.from({ length: props.maxRound }, (_, i) => i + 1);
  return (
    <BottomSheet visible={props.visible} title="Round challenges" onDismiss={props.onClose}>
      <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: spacing.sm }}>
        {rounds.map((roundNumber) => {
          const text = props.challengeFor(roundNumber);
          return (
            <OptionRow
              key={roundNumber}
              label={`Round ${roundNumber}`}
              detail={text ? `🎯 ${text}` : "No challenge · tap to add"}
              onPress={() => props.onEditRound(roundNumber)}
            />
          );
        })}
      </ScrollView>
      <View style={{ height: spacing.xs }} />
      <SheetButton label="Done" onPress={props.onClose} />
    </BottomSheet>
  );
}
