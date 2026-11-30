import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { Button, Icon, Logo, T, type IconName } from "../src/components";
import { useLanguage } from "../src/i18n/LanguageProvider";
import { useTheme } from "../src/theme";

const PHOTO = require("../assets/welcome.jpg");
// 16 thin bands with eased opacity: reads as a smooth gradient without a gradient dependency.
const FADE = Array.from({ length: 16 }, (_, i) => Number((0.96 * Math.pow((i + 1) / 16, 1.6)).toFixed(3)));

/** Cinematic welcome: real Madinaty architecture, the Darna by Evo Space lockup, one clear promise. */
export default function Welcome() {
  const { t } = useTranslation();
  const router = useRouter();
  const { lang, setLanguage } = useLanguage();
  const { colors, radii } = useTheme();
  const points: [IconName, string][] = [
    ["people-outline", t("welcome.point1")],
    ["shield-checkmark-outline", t("welcome.point2")],
    ["calculator-outline", t("welcome.point3")],
  ];
  return (
    <View style={[styles.flex, { backgroundColor: colors.brandSurface }]}>
      <Image source={PHOTO} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={t("welcome.photoAlt")} />
      {/* Layered teal scrims approximate a gradient without an extra dependency: clear sky, solid base. */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(3,30,33,0.28)" }]} />
      <View style={[styles.fadeBottom]}>
        {FADE.map((o) => (
          <View key={o} style={{ flex: 1, backgroundColor: `rgba(5,45,49,${o})` }} />
        ))}
        <View style={{ flex: 14, backgroundColor: "rgba(5,45,49,0.96)" }} />
      </View>
      <SafeAreaView style={styles.flex} edges={["top", "bottom"]}>
        <View style={styles.topRow}>
          <Logo size={40} tone="onBrand" endorsed />
          <Button
            title={lang === "ar" ? "English" : "العربية"}
            variant="onBrand"
            size="sm"
            icon="language-outline"
            onPress={() => void setLanguage(lang === "ar" ? "en" : "ar")}
            accessibilityLabel={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            testID="welcome-language"
          />
        </View>
        <View style={styles.flex} />
        <View style={styles.content}>
          <View style={styles.eyebrow}>
            <View style={[styles.rule, { backgroundColor: colors.champagne }]} />
            <T variant="overline" tone="champagne">{t("welcome.eyebrow")}</T>
          </View>
          <T variant="hero" tone="onBrand" accessibilityRole="header">{t("welcome.title")}</T>
          <T tone="onBrand" style={styles.body}>{t("welcome.body")}</T>
          <View style={[styles.points, { borderColor: "rgba(247,245,239,0.16)", borderRadius: radii.lg }]}>
            {points.map(([icon, text]) => (
              <View key={text} style={styles.point}>
                <Icon name={icon} size={18} color={colors.champagne} />
                <T variant="caption" tone="onBrand" style={styles.flex}>{text}</T>
              </View>
            ))}
          </View>
          <View style={styles.actions}>
            <Button title={t("welcome.getStarted")} variant="champagne" size="lg" fullWidth onPress={() => router.push("/register")} testID="welcome-register" />
            <Button title={t("welcome.signIn")} variant="onBrand" size="lg" fullWidth onPress={() => router.push("/login")} testID="welcome-login" />
            <Button title={t("welcome.browse")} variant="onBrand" size="sm" style={styles.guest} onPress={() => router.replace("/explore")} testID="welcome-browse" />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fadeBottom: { position: "absolute", start: 0, end: 0, bottom: 0, height: "72%" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 12 },
  content: { paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: 10 },
  rule: { width: 28, height: 2, borderRadius: 1 },
  body: { opacity: 0.88, fontSize: 16, lineHeight: 27 },
  points: { borderWidth: 1, padding: 14, gap: 10, marginTop: 4 },
  point: { flexDirection: "row", alignItems: "center", gap: 10 },
  actions: { gap: 10, marginTop: 8 },
  guest: { alignSelf: "center", borderColor: "transparent" },
});
