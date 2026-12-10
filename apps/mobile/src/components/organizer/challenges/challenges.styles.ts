import { StyleSheet } from "react-native";
import type { PadelColors } from "@padel/shared";

import { radius, spacing, touch } from "../../../theme";

export function createChallengeStyles(colors: PadelColors) {
  return StyleSheet.create({
    banner: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.surface
    },
    bannerIcon: { fontSize: 22 },
    bannerBody: { flex: 1, gap: 2 },
    bannerLabel: { color: colors.primary, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
    bannerText: { color: colors.text, fontSize: 15, fontWeight: "700", lineHeight: 20 },
    bannerAction: { color: colors.primary, fontSize: 14, fontWeight: "700", paddingHorizontal: spacing.xs },
    addLink: {
      minHeight: touch.minSecondary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.lg,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: colors.border
    },
    addLinkText: { color: colors.muted, fontSize: 14, fontWeight: "600" },
    input: {
      color: colors.text,
      fontSize: 16,
      minHeight: 88,
      padding: spacing.md,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      textAlignVertical: "top"
    },
    counter: { color: colors.muted, fontSize: 12, textAlign: "right" },
    hint: { color: colors.muted, fontSize: 14 }
  });
}
