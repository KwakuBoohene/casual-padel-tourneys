import { useEffect, useState } from "react";
import { Text, TextInput } from "react-native";
import { CHALLENGE_TEXT_MAX } from "@padel/shared";

import { BottomSheet, SheetButton } from "../../sheets";
import { useTheme } from "../../../theme/ThemeProvider";

import { createChallengeStyles } from "./challenges.styles";

interface ChallengeEditSheetProps {
  visible: boolean;
  title: string;
  initialText: string | null;
  saving: boolean;
  onSave: (text: string | null) => void;
  onClose: () => void;
}

/** Add / edit / remove one challenge. Saving blank text removes it. */
export function ChallengeEditSheet(props: ChallengeEditSheetProps) {
  const { colors } = useTheme();
  const styles = createChallengeStyles(colors);
  const [draft, setDraft] = useState(props.initialText ?? "");

  useEffect(() => {
    if (props.visible) setDraft(props.initialText ?? "");
  }, [props.visible, props.initialText]);

  const trimmed = draft.trim();
  const unchanged = trimmed === (props.initialText ?? "");

  return (
    <BottomSheet busy={props.saving} visible={props.visible} title={props.title} onDismiss={props.onClose}>
      <Text style={styles.hint}>e.g. “Play with your non-dominant hand”</Text>
      <TextInput
        autoFocus
        multiline
        editable={!props.saving}
        value={draft}
        maxLength={CHALLENGE_TEXT_MAX}
        onChangeText={setDraft}
        placeholder="Describe the challenge"
        placeholderTextColor={colors.muted}
        accessibilityLabel="Challenge text"
        style={styles.input}
      />
      <Text style={styles.counter}>
        {draft.length}/{CHALLENGE_TEXT_MAX}
      </Text>
      <SheetButton
        label={props.saving ? "Saving…" : "Save challenge"}
        variant="primary"
        disabled={props.saving || trimmed.length === 0 || unchanged}
        onPress={() => props.onSave(trimmed)}
      />
      {props.initialText ? (
        <SheetButton label="Remove challenge" variant="danger" disabled={props.saving} onPress={() => props.onSave(null)} />
      ) : null}
      <SheetButton label="Cancel" disabled={props.saving} onPress={props.onClose} />
    </BottomSheet>
  );
}
