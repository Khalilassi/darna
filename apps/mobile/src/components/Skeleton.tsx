import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "../theme";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", setReduced);
    return () => sub?.remove();
  }, []);
  return reduced;
}

/** Placeholder block with a calm pulse (static when the user prefers reduced motion). */
export function Skeleton({ width = "100%", height = 14, radius, style }: { width?: DimensionValue; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { colors, radii } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduced]);
  return <Animated.View style={[{ width, height, borderRadius: radius ?? radii.sm, backgroundColor: colors.surfaceMuted, opacity: pulse }, style]} />;
}

/** Skeleton shaped like a ListingCard, for list loading states. */
export function ListingCardSkeleton({ compact }: { compact?: boolean }) {
  const { radii } = useTheme();
  return (
    <View style={styles.card}>
      <Skeleton height={compact ? 150 : 220} radius={radii.lg} />
      <Skeleton width="45%" height={22} />
      <Skeleton width="80%" />
      <Skeleton width="60%" height={12} />
    </View>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  const { t } = useTranslation();
  return (
    <View style={styles.list} accessibilityRole="progressbar" accessibilityLabel={t("common.loading")}>
      {Array.from({ length: count }, (_, i) => <ListingCardSkeleton key={i} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  list: { gap: 24, paddingVertical: 8 },
});
