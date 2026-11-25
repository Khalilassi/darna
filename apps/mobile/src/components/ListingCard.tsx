import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import type { Schemas } from "@darna/api-client";
import { mediaUrl } from "../config";
import { formatArea, formatMoney } from "../i18n/format";
import { useLanguage } from "../i18n/LanguageProvider";
import { useTheme } from "../theme";
import { Badge } from "./Badge";
import { IconButton } from "./Button";
import { Icon } from "./Icon";
import { T } from "./T";

type CardData = Pick<
  Schemas["ListingCard"],
  | "id" | "title" | "purpose" | "status" | "cover_photo_url" | "featured" | "owner_verified" | "financials_verified"
  | "district_name_en" | "district_name_ar" | "project_name_en" | "project_name_ar" | "group_code" | "property_type"
  | "bedrooms" | "bathrooms" | "area_sqm" | "sale_cash_price" | "sale_initial_cash" | "sale_payment_mode" | "monthly_rent"
>;

export interface ListingCardProps {
  listing: CardData;
  onPress?: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  /** Comparison: shows a compare toggle on the photo when provided. */
  compared?: boolean;
  onToggleCompare?: () => void;
  selected?: boolean;
  compact?: boolean;
}

/** Headline price: sale cash price, or monthly rent for rent-only listings. */
export function headlinePrice(l: Pick<CardData, "purpose" | "sale_cash_price" | "monthly_rent">) {
  if (l.purpose === "rent") return { amount: l.monthly_rent, monthly: true };
  return { amount: l.sale_cash_price, monthly: false };
}

/**
 * Photography-first listing card. Progressive disclosure: price, location and size up front; payment
 * mode and verification as quiet chips. Every badge comes from an API flag, never inferred.
 *
 * The whole card is one press target rendered *behind* the content (so the favourite / compare
 * buttons are siblings, not nested buttons, which is invalid on web).
 */
export function ListingCard({ listing: l, onPress, favorite, onToggleFavorite, compared, onToggleCompare, selected, compact }: ListingCardProps) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { colors, radii, motion } = useTheme();
  const [pressed, setPressed] = useState(false);
  const price = headlinePrice(l);
  const district = lang === "ar" ? l.district_name_ar : l.district_name_en;
  const project = lang === "ar" ? l.project_name_ar : l.project_name_en;
  const uri = mediaUrl(l.cover_photo_url);
  const priceText = `${formatMoney(price.amount, lang)}${price.monthly ? ` ${t("common.perMonth")}` : ""}`;
  const installments = l.purpose !== "rent" && l.sale_payment_mode === "installments";
  const place = [district, l.group_code ? t("listing.group", { code: l.group_code }) : null, project].filter(Boolean).join(" · ");
  return (
    <View
      testID={`listing-card-${l.id}`}
      style={[
        styles.card,
        { opacity: pressed ? 0.94 : 1, transform: [{ scale: pressed ? motion.pressScale : 1 }] },
        selected ? { borderColor: colors.primary, borderWidth: 2, borderRadius: radii.lg + 4, padding: 4 } : null,
      ]}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          accessibilityRole="button"
          accessibilityLabel={`${l.title}, ${priceText}, ${district}`}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View pointerEvents="none" style={{ gap: 12 }}>
        <View style={[styles.imageWrap, { height: compact ? 150 : 228, borderRadius: radii.lg, backgroundColor: colors.surfaceMuted }]}>
          {uri ? (
            <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} recyclingKey={l.id} accessibilityIgnoresInvertColors />
          ) : (
            <View style={styles.noPhoto}>
              <Icon name="image-outline" size={32} color={colors.textMuted} />
            </View>
          )}
          <View style={styles.photoChips}>
            {l.featured ? <Badge label={t("listing.featured")} tone="featured" icon="megaphone-outline" testID="badge-featured" /> : null}
            {l.status === "under_offer" ? <Badge label={t("listing.underOffer")} tone="dark" /> : null}
          </View>
          <View style={styles.photoBottom}>
            <Badge label={t(`enum.purpose.${l.purpose}`)} tone="light" />
          </View>
        </View>
        <View style={[styles.body, { gap: compact ? 2 : 4 }]}>
          <View style={styles.priceRow}>
            <T variant={compact ? "heading" : "price"} testID="listing-price" numberOfLines={1} style={styles.shrink}>
              {formatMoney(price.amount, lang)}
              {price.monthly ? <T variant="caption" tone="muted">{` ${t("common.perMonth")}`}</T> : null}
            </T>
            {selected ? <Icon name="checkmark-circle" color={colors.primary} size={22} /> : null}
          </View>
          {installments && l.sale_initial_cash ? (
            <View style={styles.inline}>
              <View style={[styles.dot, { backgroundColor: colors.champagne }]} />
              <T variant="caption" tone="accent" numberOfLines={1} style={styles.shrink}>{t("listing.initialCash", { value: formatMoney(l.sale_initial_cash, lang) })}</T>
            </View>
          ) : null}
          {l.purpose === "sale_and_rent" && l.monthly_rent ? (
            <T variant="caption" tone="muted">{`${t("enum.purpose.rent")}: ${formatMoney(l.monthly_rent, lang)} ${t("common.perMonth")}`}</T>
          ) : null}
          <T variant="bodyStrong" numberOfLines={1} style={{ marginTop: 2 }}>{l.title}</T>
          <T variant="caption" tone="muted" numberOfLines={1}>{`${t(`enum.propertyType.${l.property_type}`)} · ${place}`}</T>
          <View style={styles.specs}>
            <Spec icon="bed-outline" text={t("listing.beds", { count: l.bedrooms })} />
            <Spec icon="water-outline" text={t("listing.baths", { count: l.bathrooms })} />
            <Spec icon="resize-outline" text={formatArea(l.area_sqm, lang)} />
          </View>
          {l.owner_verified || (l.financials_verified && !compact) ? (
            <View style={[styles.inline, { marginTop: 4, flexWrap: "wrap" }]}>
              {l.owner_verified ? <Badge label={t("listing.verifiedOwner")} tone="verified" icon="shield-checkmark" testID="badge-owner-verified" /> : null}
              {l.financials_verified && !compact ? (
                <Badge label={t("listing.financialsVerified")} tone="verified" icon="document-text-outline" testID="badge-fin-verified" />
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      {onToggleFavorite || onToggleCompare ? (
        <View style={styles.photoActions} pointerEvents="box-none">
          {onToggleCompare ? (
            <IconButton
              icon={compared ? "git-compare" : "git-compare-outline"}
              label={compared ? t("compare.remove") : t("compare.selectToCompare")}
              onPress={onToggleCompare}
              color={compared ? colors.primary : colors.photoControlFg}
              background={colors.photoControlBg}
              size={20}
              testID={`compare-${l.id}`}
            />
          ) : null}
          {onToggleFavorite ? (
            <IconButton
              icon={favorite ? "heart" : "heart-outline"}
              label={favorite ? t("listing.unfavorite") : t("listing.favorite")}
              onPress={onToggleFavorite}
              color={favorite ? colors.danger : colors.photoControlFg}
              background={colors.photoControlBg}
              size={20}
              testID={`fav-${l.id}`}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Spec({ icon, text }: { icon: React.ComponentProps<typeof Icon>["name"]; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.spec}>
      <Icon name={icon} size={15} color={colors.textMuted} />
      <T variant="caption">{text}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  imageWrap: { width: "100%", overflow: "hidden" },
  noPhoto: { flex: 1, alignItems: "center", justifyContent: "center" },
  photoChips: { position: "absolute", top: 12, start: 12, gap: 6, maxWidth: "65%" },
  photoBottom: { position: "absolute", bottom: 12, start: 12 },
  photoActions: { position: "absolute", top: 10, end: 10, flexDirection: "row", gap: 8 },
  body: { paddingHorizontal: 2 },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  shrink: { flexShrink: 1 },
  inline: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  specs: { flexDirection: "row", gap: 16, flexWrap: "wrap", marginTop: 4 },
  spec: { flexDirection: "row", alignItems: "center", gap: 5 },
});
