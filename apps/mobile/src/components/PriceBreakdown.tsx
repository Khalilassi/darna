import React from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { Schemas } from "@darna/api-client";
import { formatDate, formatMoney, formatPercent, toNumber } from "../i18n/format";
import { useLanguage } from "../i18n/LanguageProvider";
import type { Language } from "../i18n/language";
import { useTheme } from "../theme";
import { Badge, type BadgeTone } from "./Badge";
import { Divider, KeyValue } from "./Layout";
import { Icon } from "./Icon";
import { Notice } from "./Notice";
import { T } from "./T";

type LineItem = Schemas["LineItem"];
type Provenance = Schemas["Provenance"];

const PROVENANCE_TONE: Record<Provenance, BadgeTone> = {
  verified: "verified",
  seller_provided: "neutral",
  estimate: "warning",
  unknown: "danger",
};

/** Localized label for a line-item / fee code; unknown codes are humanized ("club_fee" -> "Club fee"). */
export function lineItemLabel(code: string, t: TFunction): string {
  const fallback = code.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  return t(`lineItem.${code}`, { defaultValue: fallback });
}

export function ProvenanceBadge({ provenance }: { provenance: Provenance }) {
  const { t } = useTranslation();
  return (
    <Badge
      label={t(`provenance.${provenance}`)}
      tone={PROVENANCE_TONE[provenance]}
      icon={provenance === "verified" ? "shield-checkmark" : undefined}
      testID={`provenance-${provenance}`}
    />
  );
}

/** "transfer_fee: based on 2025 rates" -> "Developer transfer fee: based on 2025 rates". */
function localizeAssumption(text: string, t: TFunction): string {
  const m = /^([a-z0-9_]+): (.*)$/.exec(text);
  return m ? `${lineItemLabel(m[1], t)}: ${m[2]}` : text;
}

function LineItemRow({ item, lang, t }: { item: LineItem; lang: Language; t: TFunction }) {
  const unconfirmed = item.timing === "unconfirmed" || item.amount === null;
  return (
    <View style={styles.item} testID={`line-${item.code}`}>
      <View style={styles.itemHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="bodyStrong">{lineItemLabel(item.code, t)}</T>
          <T variant="caption" tone="muted">
            {[
              unconfirmed ? null : t(item.timing === "future" ? "fin.future" : "fin.atSigning"),
              item.payer !== "buyer" ? t("fin.paidBy", { payer: t(`enum.payer.${item.payer}`) }) : null,
            ].filter(Boolean).join(" · ")}
          </T>
        </View>
        {unconfirmed ? (
          <T variant="bodyStrong" tone="warning" testID="not-confirmed">{t("fin.notConfirmed")}</T>
        ) : (
          <T variant="bodyStrong" style={item.counted_in === "excluded" ? styles.excludedAmount : undefined}>{formatMoney(item.amount, lang)}</T>
        )}
      </View>
      <View style={styles.itemMeta}>
        <ProvenanceBadge provenance={item.provenance} />
        {item.counted_in === "estimates" ? <Badge label={t("fin.estimatedExtra")} tone="warning" /> : null}
        {item.counted_in === "excluded" && !unconfirmed ? <Badge label={t("fin.excluded")} tone="neutral" /> : null}
      </View>
      {unconfirmed ? <T variant="caption" tone="muted">{t("fin.notConfirmedHelp")}</T> : null}
      {item.note ? <T variant="caption" tone="muted">{t(`fin.${item.note}`, { defaultValue: item.note })}</T> : null}
      {item.assumption ? <T variant="caption" tone="warning" testID="assumption">{t("fin.assumption", { text: item.assumption })}</T> : null}
    </View>
  );
}

function Warnings({ codes }: { codes: string[] }) {
  const { t } = useTranslation();
  if (!codes.length) return null;
  return (
    <View style={{ gap: 8 }}>
      {codes.map((c) => (
        <Notice key={c} tone={c === "price_below_amount_paid" || c === "overdue_installments" ? "warning" : "info"} testID={`warning-${c}`}>
          {t(`warnings.${c}`, { defaultValue: c })}
        </Notice>
      ))}
    </View>
  );
}

/** Teal "cash today" hero: the one number a buyer must plan for first. */
function CashHero({ label, value, help, testID }: { label: string; value: string; help: string; testID: string }) {
  const { colors, radii } = useTheme();
  return (
    <View style={[styles.hero, { backgroundColor: colors.brandSurface, borderRadius: radii.lg }]}>
      <View style={styles.heroHead}>
        <View style={[styles.heroRule, { backgroundColor: colors.champagne }]} />
        <T variant="overline" tone="champagne">{label}</T>
      </View>
      <T variant="display" tone="onBrand" testID={testID} style={styles.ltrNum}>{value}</T>
      <T variant="caption" tone="onBrand" style={{ opacity: 0.8 }}>{help}</T>
    </View>
  );
}

/** Small labelled figure tile used in the financial grid. */
function FinStat({ label, value, help, tone }: { label: string; value: string; help?: string; tone?: "muted" | "warning" }) {
  const { colors, radii } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.surfaceMuted, borderRadius: radii.md }]}>
      <T variant="caption" tone="muted" numberOfLines={2}>{label}</T>
      <T variant="figure" tone={tone === "warning" ? "warning" : "default"} numberOfLines={1} adjustsFontSizeToFit style={styles.ltrNum}>{value}</T>
      {help ? <T variant="caption" tone="muted" numberOfLines={2}>{help}</T> : null}
    </View>
  );
}

/**
 * Two-part bar: cash at signing vs later installments. Drawn only when the two API figures add up to
 * the API's known total (display only; no figure is computed here).
 */
function CompositionBar({ atSigning, later, total, lang }: { atSigning: number; later: number; total: number; lang: Language }) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  if (!(total > 0) || Math.abs(atSigning + later - total) > 1 || later <= 0) return null;
  const share = atSigning / total;
  return (
    <View style={{ gap: 8 }} testID="composition">
      <View style={[styles.bar, { borderRadius: radii.pill, backgroundColor: colors.surfaceMuted }]}>
        <View style={{ flex: share, backgroundColor: colors.primary }} />
        <View style={{ width: 2, backgroundColor: colors.surface }} />
        <View style={{ flex: 1 - share, backgroundColor: colors.champagne }} />
      </View>
      <View style={styles.legend}>
        <LegendItem color={colors.primary} label={t("fin.atSigning")} value={`${formatMoney(atSigning, lang)} · ${formatPercent(share, lang)}`} />
        <LegendItem color={colors.champagne} label={t("fin.future")} value={`${formatMoney(later, lang)} · ${formatPercent(1 - share, lang)}`} />
      </View>
    </View>
  );
}

function LegendItem({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <T variant="caption" tone="muted">{label}</T>
        <T variant="label" style={styles.ltrNum}>{value}</T>
      </View>
    </View>
  );
}

/** Installments by year as a vertical timeline with proportional bars. */
function ScheduleTimeline({ b, lang }: { b: Schemas["SaleBreakdown"]; lang: Language }) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  const max = Math.max(...b.schedule_summary.map((s) => toNumber(s.total) ?? 0), 1);
  const year = (y: number) => new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en", { useGrouping: false }).format(y);
  return (
    <View style={styles.rows} testID="schedule">
      <T variant="heading">{t("fin.schedule")}</T>
      {b.next_installment ? (
        <View style={[styles.next, { borderColor: colors.champagne, borderRadius: radii.md, backgroundColor: colors.accentMuted }]}>
          <Icon name="calendar-outline" size={18} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <T variant="caption" tone="muted">{t("fin.nextInstallment")}</T>
            <T variant="bodyStrong">{t("fin.nextInstallmentValue", { amount: formatMoney(b.next_installment.amount, lang), date: formatDate(b.next_installment.due_date, lang) })}</T>
          </View>
        </View>
      ) : null}
      <View style={{ gap: 2 }}>
        {b.schedule_summary.map((s, i) => {
          const v = toNumber(s.total) ?? 0;
          return (
            <View key={`${s.schedule}-${s.year}`} style={styles.tlRow}>
              <View style={styles.tlRail}>
                <View style={[styles.tlDot, { backgroundColor: i === 0 ? colors.champagne : colors.primary }]} />
                {i < b.schedule_summary.length - 1 ? <View style={[styles.tlLine, { backgroundColor: colors.border }]} /> : null}
              </View>
              <View style={{ flex: 1, gap: 4, paddingBottom: 12 }}>
                <View style={styles.tlHead}>
                  <T variant="bodyStrong">{year(s.year)}</T>
                  <T variant="bodyStrong" style={styles.ltrNum}>{formatMoney(s.total, lang)}</T>
                </View>
                <T variant="caption" tone="muted">{t("fin.scheduleRow", { count: s.count, schedule: lineItemLabel(s.schedule, t) })}</T>
                <View style={[styles.tlTrack, { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill }]}>
                  <View style={{ width: `${Math.max(4, (v / max) * 100)}%`, height: "100%", borderRadius: radii.pill, backgroundColor: s.schedule === "unit" ? colors.primary : colors.champagne }} />
                </View>
              </View>
            </View>
          );
        })}
      </View>
      {b.final_installment_date ? <KeyValue label={t("fin.finalInstallment")} value={formatDate(b.final_installment_date, lang)} /> : null}
    </View>
  );
}

/** How Darna labels every number: verified, seller-provided, estimate, unknown. */
export function ProvenanceLegend() {
  const { t } = useTranslation();
  return (
    <View style={styles.rows} testID="provenance-legend">
      <T variant="caption" tone="muted">{t("fin.legendTitle")}</T>
      <View style={styles.itemMeta}>
        {(["verified", "seller_provided", "estimate", "unknown"] as Provenance[]).map((p) => (
          <Badge
            key={p}
            label={t(`provenance.${p}`)}
            tone={PROVENANCE_TONE[p]}
            icon={p === "verified" ? "shield-checkmark" : p === "seller_provided" ? "person-outline" : p === "estimate" ? "analytics-outline" : "help-circle-outline"}
          />
        ))}
      </View>
    </View>
  );
}

export function SaleBreakdownView({ b }: { b: Schemas["SaleBreakdown"] }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const hasEstimates = (toNumber(b.estimated_extra) ?? 0) > 0;
  const verifiedShare = toNumber(b.verified_share) ?? 0;
  const installments = b.payment_mode === "installments";
  return (
    <View style={styles.wrap} testID="sale-breakdown">
      <CashHero label={t("fin.initialCash")} value={formatMoney(b.initial_cash_required, lang)} help={t("fin.initialCashHelp")} testID="initial-cash" />
      <Warnings codes={b.warnings} />
      {installments ? (
        <CompositionBar
          atSigning={toNumber(b.initial_cash_required) ?? 0}
          later={toNumber(b.future_liabilities) ?? 0}
          total={toNumber(b.known_total_cost) ?? 0}
          lang={lang}
        />
      ) : null}
      <View style={styles.grid}>
        <FinStat label={t("fin.ownerCashPrice")} value={formatMoney(b.owner_cash_price, lang)} />
        {installments ? <FinStat label={t("fin.futureLiabilities")} value={formatMoney(b.future_liabilities, lang)} /> : null}
        {(toNumber(b.overdue_total) ?? 0) > 0 ? <FinStat label={t("fin.overdueTotal")} value={formatMoney(b.overdue_total, lang)} tone="warning" /> : null}
        <FinStat label={t("fin.pricePerSqm")} value={formatMoney(b.price_per_sqm, lang)} />
        {b.owner_premium !== null && b.owner_premium !== undefined ? (
          <FinStat label={t("fin.ownerPremium")} value={formatMoney(b.owner_premium, lang)} />
        ) : null}
      </View>
      <View style={styles.rows}>
        <KeyValue label={t("fin.knownTotal")} help={t("fin.knownTotalHelp")} value={formatMoney(b.known_total_cost, lang)} strong />
        {hasEstimates ? (
          <>
            <KeyValue label={t("fin.estimatedExtra")} value={`+ ${formatMoney(b.estimated_extra, lang)}`} tone="muted" />
            <KeyValue label={t("fin.totalWithEstimates")} value={formatMoney(b.total_with_estimates, lang)} />
          </>
        ) : null}
        {verifiedShare > 0 ? (
          <T variant="caption" tone="success">{t("fin.verifiedShare", { pct: formatPercent(verifiedShare, lang) })}</T>
        ) : null}
      </View>

      {installments && b.schedule_summary.length ? <ScheduleTimeline b={b} lang={lang} /> : null}

      <View style={styles.rows}>
        <T variant="heading">{t("fin.lineItems")}</T>
        <ProvenanceLegend />
        {b.line_items.map((li, i) => (
          <React.Fragment key={`${li.code}-${i}`}>
            {i ? <Divider /> : null}
            <LineItemRow item={li} lang={lang} t={t} />
          </React.Fragment>
        ))}
      </View>
      <Assumptions items={b.assumptions} />
    </View>
  );
}

export function RentBreakdownView({ b, minLeaseMonths }: { b: Schemas["RentBreakdown"]; minLeaseMonths?: number }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const assumptions = b.assumptions.filter((a) => !a.startsWith("min_term_rent_total"));
  return (
    <View style={styles.wrap} testID="rent-breakdown">
      <CashHero label={t("fin.moveIn")} value={formatMoney(b.move_in_cash_required, lang)} help={t("fin.moveInHelp")} testID="move-in" />
      <Warnings codes={b.warnings} />
      <View style={styles.grid}>
        <FinStat label={t("fin.monthly")} value={formatMoney(b.monthly_rent, lang)} />
        <FinStat label={t("fin.advanceRent")} value={formatMoney(b.advance_rent, lang)} />
        <FinStat label={t("fin.deposit")} value={formatMoney(b.security_deposit, lang)} help={t("fin.refundable_per_lease_terms")} />
      </View>
      <View style={styles.rows}>
        <KeyValue
          label={minLeaseMonths ? `${t("fin.minTermTotal")} · ${t("common.months", { count: minLeaseMonths })}` : t("fin.minTermTotal")}
          help={b.min_term_rent_assumes_increase ? t("fin.minTermIncrease") : undefined}
          value={formatMoney(b.min_term_rent_total, lang)}
          strong
        />
      </View>
      <View style={styles.rows}>
        <T variant="heading">{t("fin.lineItems")}</T>
        <ProvenanceLegend />
        {b.line_items.map((li, i) => (
          <React.Fragment key={`${li.code}-${i}`}>
            {i ? <Divider /> : null}
            <LineItemRow item={li} lang={lang} t={t} />
          </React.Fragment>
        ))}
      </View>
      <Assumptions items={assumptions} />
    </View>
  );
}

function Assumptions({ items }: { items: string[] }) {
  const { t } = useTranslation();
  if (!items.length) return null;
  return (
    <View style={styles.rows} testID="assumptions">
      <T variant="heading">{t("fin.assumptions")}</T>
      {items.map((a) => (
        <T key={a} variant="caption" tone="muted">{`• ${localizeAssumption(a, t)}`}</T>
      ))}
    </View>
  );
}

/** Financial breakdown for a listing: sale and/or rent, with provenance on every line. */
export function PriceBreakdown({
  sale, rent, minLeaseMonths,
}: { sale?: Schemas["SaleBreakdown"] | null; rent?: Schemas["RentBreakdown"] | null; minLeaseMonths?: number }) {
  return (
    <View style={{ gap: 24 }}>
      {sale ? <SaleBreakdownView b={sale} /> : null}
      {rent ? <RentBreakdownView b={rent} minLeaseMonths={minLeaseMonths} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20 },
  hero: { padding: 20, gap: 6 },
  heroHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroRule: { width: 20, height: 2, borderRadius: 1 },
  // Amounts keep their own reading order inside RTL sentences.
  ltrNum: { writingDirection: "auto" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  stat: { flexGrow: 1, flexBasis: "46%", padding: 14, gap: 2 },
  bar: { height: 12, flexDirection: "row", overflow: "hidden" },
  legend: { flexDirection: "row", gap: 16 },
  legendItem: { flex: 1, flexDirection: "row", gap: 8, alignItems: "flex-start" },
  swatch: { width: 10, height: 10, borderRadius: 3, marginTop: 5 },
  next: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderWidth: 1 },
  tlRow: { flexDirection: "row", gap: 12 },
  tlRail: { width: 12, alignItems: "center" },
  tlDot: { width: 10, height: 10, borderRadius: 5, marginTop: 8 },
  tlLine: { width: 2, flex: 1, marginTop: 4 },
  tlHead: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  tlTrack: { height: 6, overflow: "hidden" },
  rows: { gap: 10 },
  item: { gap: 6, paddingVertical: 4 },
  itemHead: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  itemMeta: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  excludedAmount: { opacity: 0.6 },
});
