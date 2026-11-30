import React from "react";
import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";
import { fontByWeight, fonts, type FontWeight } from "@darna/design-tokens";
import { useTheme } from "../theme";

export type Tone = "default" | "muted" | "primary" | "accent" | "danger" | "warning" | "success" | "info" | "inverse" | "onPrimary" | "onBrand" | "champagne";
type Variant = keyof ReturnType<typeof useTheme>["typography"];

export interface TProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  center?: boolean;
  children?: React.ReactNode;
}

/** Themed text. Alignment follows the writing direction (no hard-coded left/right). */
export function T({ variant = "body", tone = "default", center, style, ...rest }: TProps) {
  const { colors, typography } = useTheme();
  const color = {
    default: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    accent: colors.accent,
    danger: colors.danger,
    warning: colors.warning,
    success: colors.success,
    info: colors.info,
    inverse: colors.textInverse,
    onPrimary: colors.onPrimary,
    onBrand: colors.onBrandSurface,
    champagne: colors.champagne,
  }[tone];
  const merged = [typography[variant] as TextStyle, { color }, center ? ({ textAlign: "center" } as const) : null, style];
  return <Text {...rest} style={[merged, fontFor(StyleSheet.flatten(merged)?.fontWeight)]} />;
}

/**
 * Custom fonts are selected by family name per weight (Android ignores fontWeight for custom faces, and
 * web would synthesize a fake bold on top of the bold face), so the weight is folded into the family.
 */
export function fontFor(weight: TextStyle["fontWeight"] | undefined): TextStyle {
  const w = String(weight ?? "400");
  const key = (w === "bold" ? "700" : w === "normal" ? "400" : w) as FontWeight;
  return { fontFamily: fontByWeight[key] ?? (Number(w) >= 600 ? fonts.bold : fonts.regular), fontWeight: "normal" };
}
