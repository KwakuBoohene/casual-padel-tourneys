import { Switch, Text, View } from "react-native";

import { radius, spacing, touch } from "../../../theme";
import { useTheme } from "../../../theme/ThemeProvider";

interface ChallengeToggleRowProps {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  helper: string;
}

export function ChallengeToggleRow(props: ChallengeToggleRowProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        minHeight: touch.minSecondary,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        opacity: props.disabled ? 0.55 : 1
      }}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>🎯 Challenges</Text>
        <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18 }}>{props.helper}</Text>
      </View>
      <Switch
        value={props.value}
        onValueChange={props.onChange}
        disabled={props.disabled}
        trackColor={{ false: colors.surfaceAlt, true: colors.primary }}
        thumbColor={colors.surface}
        accessibilityLabel="Challenges"
      />
    </View>
  );
}
