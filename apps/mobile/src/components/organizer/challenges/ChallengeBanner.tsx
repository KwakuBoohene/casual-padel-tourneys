import { Pressable, Text, View } from "react-native";

import { useTheme } from "../../../theme/ThemeProvider";

import { createChallengeStyles } from "./challenges.styles";

interface ChallengeBannerProps {
  /** Small caps label, e.g. "ROUND 2 CHALLENGE" or "CURRENT CHALLENGE". */
  label: string;
  text: string | null;
  addLabel?: string;
  /** Omit to render read-only. */
  onEdit?: () => void;
}

/** Highlighted challenge strip, or a dashed "+ Add challenge" link when the slot is empty. */
export function ChallengeBanner(props: ChallengeBannerProps) {
  const { colors } = useTheme();
  const styles = createChallengeStyles(colors);

  if (!props.text) {
    if (!props.onEdit) return null;
    return (
      <Pressable accessibilityRole="button" onPress={props.onEdit} style={styles.addLink}>
        <Text style={styles.addLinkText}>{props.addLabel ?? "+ Add challenge"}</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.banner} accessibilityLabel={`${props.label}: ${props.text}`}>
      <Text style={styles.bannerIcon}>🎯</Text>
      <View style={styles.bannerBody}>
        <Text style={styles.bannerLabel}>{props.label}</Text>
        <Text style={styles.bannerText} numberOfLines={3}>
          {props.text}
        </Text>
      </View>
      {props.onEdit ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Edit challenge" onPress={props.onEdit} hitSlop={8}>
          <Text style={styles.bannerAction}>Edit</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
