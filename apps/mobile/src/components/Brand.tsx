import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { brand, logo } from "@darna/design-tokens";
import { useTheme } from "../theme";
import { T } from "./T";

/**
 * The Darna mark drawn with plain views (no SVG dependency), from the shared `logo` geometry:
 * an arched doorway, slightly open, with champagne light falling onto the threshold.
 */
export function BrandMark({ size = 40, tile = true, style }: { size?: number; tile?: boolean; style?: StyleProp<ViewStyle> }) {
  const u = size / logo.viewBox;
  const { arch, leaves, threshold } = logo;
  const r = (arch.width / 2) * u;
  return (
    <View
      style={[{ width: size, height: size, borderRadius: tile ? logo.tile.radius * u : 0, backgroundColor: tile ? logo.tile.color : "transparent" }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={brand.name}
    >
      <View style={[styles.abs, { left: arch.x * u, top: arch.y * u, width: arch.width * u, height: arch.height * u, borderTopLeftRadius: r, borderTopRightRadius: r, backgroundColor: arch.color }]} />
      <View style={[styles.abs, { left: leaves.left.x * u, top: arch.y * u, width: leaves.left.width * u, height: arch.height * u, borderTopLeftRadius: r, backgroundColor: leaves.color }]} />
      <View style={[styles.abs, { left: leaves.right.x * u, top: arch.y * u, width: leaves.right.width * u, height: arch.height * u, borderTopRightRadius: r, backgroundColor: leaves.color }]} />
      <View style={[styles.abs, { left: threshold.x * u, top: threshold.y * u, width: threshold.width * u, height: threshold.height * u, borderRadius: threshold.radius * u, backgroundColor: threshold.color }]} />
    </View>
  );
}

/** Mark + wordmark lockup. `endorsed` adds the subtle "by Evo Space" line. */
export function Logo({
  size = 40, tone = "default", endorsed = false, testID,
}: { size?: number; tone?: "default" | "onBrand"; endorsed?: boolean; testID?: string }) {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const ar = i18n.language === "ar";
  const fg = tone === "onBrand" ? colors.onBrandSurface : colors.text;
  const sub = tone === "onBrand" ? colors.champagne : colors.textMuted;
  return (
    <View style={styles.lockup} testID={testID} accessible accessibilityLabel={`${ar ? brand.nameAr : brand.name} ${brand.endorsement}`}>
      <BrandMark size={size} />
      <View>
        <T variant="title" style={{ color: fg, fontSize: size * 0.55, lineHeight: size * 0.75 }}>{ar ? brand.nameAr : brand.name}</T>
        {endorsed ? <T variant="label" style={{ color: sub, fontSize: 11, lineHeight: 14 }}>{brand.endorsement}</T> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  lockup: { flexDirection: "row", alignItems: "center", gap: 10 },
});
