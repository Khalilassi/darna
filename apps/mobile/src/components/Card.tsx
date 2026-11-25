import React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme";

/**
 * Surface container. Variants: `default` (white on ivory, hairline + soft shadow), `muted` (tinted, no
 * shadow: for grouping inside other surfaces), `brand` (deep teal hero surface).
 */
export function Card({
  children, onPress, style, padded = true, variant = "default", accessibilityLabel, testID,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  variant?: "default" | "muted" | "brand";
  accessibilityLabel?: string;
  testID?: string;
}) {
  const { colors, radii, shadow } = useTheme();
  const look = {
    default: [shadow.card, { backgroundColor: colors.surface, borderColor: colors.border }],
    muted: { backgroundColor: colors.surfaceMuted, borderColor: "transparent" },
    brand: { backgroundColor: colors.brandSurface, borderColor: "transparent" },
  }[variant];
  const base = [styles.card, look, { borderRadius: radii.lg }, padded && styles.padded, style];
  if (!onPress) return <View style={base} testID={testID}>{children}</View>;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [...base, pressed && { opacity: 0.94, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  padded: { padding: 18, gap: 12 },
});
