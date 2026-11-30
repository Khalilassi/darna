import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../src/api/client";
import { errorMessage } from "../../src/api/errors";
import { useCreateSavedSearch, useFavoriteIds, useNotifications, useProjects, useToggleFavorite } from "../../src/api/queries";
import { useAuth } from "../../src/auth/AuthProvider";
import {
  BrandMark, Button, CompareBar, EmptyState, ErrorState, Icon, IconButton, ListingCard, ListSkeleton, LoadingState, Notice, Segmented, Select, T, TextField,
  type IconName,
} from "../../src/components";
import { useCompare } from "../../src/state/compare";
import { SearchNameModal } from "../../src/features/SearchNameModal";
import { describeFilters, toSearchFilters } from "../../src/lib/savedSearch";
import { useLanguage } from "../../src/i18n/LanguageProvider";
import { countActiveFilters, emptyFilters, SORT_KEYS, toListingQuery, useFilters, type SortKey } from "../../src/state/filters";
import { useTheme } from "../../src/theme";

const PAGE_SIZE = 10;

export default function Explore() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const compare = useCompare();
  const { status } = useAuth();
  const { filters, setFilters } = useFilters();
  const projects = useProjects();
  const favIds = useFavoriteIds();
  const toggleFav = useToggleFavorite();
  const notifications = useNotifications();
  const [q, setQ] = useState(filters.q ?? "");
  const createSaved = useCreateSavedSearch();
  const [saving, setSaving] = useState(false);
  const [savedName, setSavedName] = useState<string | null>(null);

  // Default to Madinaty (the largest community), else the first active project.
  useEffect(() => {
    const list = projects.data;
    if (!filters.project_id && list?.length) setFilters((f) => ({ ...f, project_id: (list.find((p) => p.slug === "madinaty") ?? list[0]).id }));
  }, [projects.data, filters.project_id, setFilters]);

  // Debounce free-text search.
  useEffect(() => {
    const h = setTimeout(() => setFilters((f) => (f.q === (q.trim() || undefined) ? f : { ...f, q: q.trim() || undefined })), 400);
    return () => clearTimeout(h);
  }, [q, setFilters]);

  const query = useInfiniteQuery({
    queryKey: ["public", "listings", filters],
    enabled: !!filters.project_id || projects.isError,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      unwrap(await api.GET("/listings", { params: { query: toListingQuery(filters, pageParam, PAGE_SIZE) as never } })),
    getNextPageParam: (last) => (last.page * last.page_size < last.total ? last.page + 1 : undefined),
  });

  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const total = query.data?.pages[0]?.total ?? 0;
  const activeCount = countActiveFilters(filters);
  const project = projects.data?.find((p) => p.id === filters.project_id);

  const district = project?.districts.find((d) => d.id === filters.district_id);
  const defaultSearchName = describeFilters(filters, t, lang, { districtName: district ? (lang === "ar" ? district.name_ar : district.name_en) : null });
  const openSave = () => {
    if (status !== "signedIn") return router.push("/login");
    createSaved.reset();
    setSavedName(null);
    setSaving(true);
  };

  const onFavorite = (id: string) => {
    if (status !== "signedIn") return router.push("/login");
    toggleFav.mutate({ id, on: !favIds.has(id) });
  };

  const villaTypes = ["villa", "twin_house", "townhouse"] as const;
  const isVillas = filters.property_type.length > 0 && filters.property_type.every((p) => (villaTypes as readonly string[]).includes(p));
  const isApartments = filters.property_type.length > 0 && filters.property_type.every((p) => !(villaTypes as readonly string[]).includes(p));
  const quick: { key: string; label: string; icon?: IconName; active: boolean; onPress: () => void; testID?: string }[] = [
    {
      key: "filters",
      label: activeCount ? t("explore.filtersCount", { count: activeCount }) : t("explore.filters"),
      icon: "options-outline",
      active: activeCount > 0,
      onPress: () => router.push("/filters"),
      testID: "open-filters",
    },
    {
      key: "inst",
      label: t("explore.quickInstallments"),
      active: filters.payment_mode === "installments",
      onPress: () => setFilters((f) => ({ ...f, payment_mode: f.payment_mode === "installments" ? undefined : "installments" })),
    },
    {
      key: "ready",
      label: t("explore.quickReady"),
      active: filters.delivery_status === "ready",
      onPress: () => setFilters((f) => ({ ...f, delivery_status: f.delivery_status === "ready" ? undefined : "ready" })),
    },
    {
      key: "apt",
      label: t("explore.quickApartments"),
      active: isApartments,
      onPress: () => setFilters((f) => ({ ...f, property_type: isApartments ? [] : ["apartment", "duplex", "penthouse", "studio"] })),
    },
    {
      key: "villa",
      label: t("explore.quickVillas"),
      active: isVillas,
      onPress: () => setFilters((f) => ({ ...f, property_type: isVillas ? [] : [...villaTypes] })),
    },
    {
      key: "market",
      label: t("explore.market"),
      icon: "stats-chart-outline",
      active: false,
      onPress: () => router.push(filters.purpose ? `/market?purpose=${filters.purpose}` : "/market"),
      testID: "open-market",
    },
    { key: "save", label: t("savedSearch.save"), icon: "bookmark-outline", active: false, onPress: openSave, testID: "save-search" },
  ];
  const districts = useMemo(() => [...(project?.districts ?? [])].sort(naturalDistrict), [project]);

  const header = (
    <View style={{ gap: spacing.md, paddingBottom: spacing.sm }}>
      <View style={styles.topRow}>
        <BrandMark size={36} style={{ marginTop: 4 }} />
        <View style={{ flex: 1 }}>
          <T variant="caption" tone="muted">{t("explore.greeting")}</T>
          {projects.data && projects.data.length > 1 ? (
            <Select
              value={filters.project_id}
              onChange={(v) => v && setFilters(emptyFilters({ project_id: v, purpose: filters.purpose }))}
              options={projects.data.map((p) => ({ value: p.id, label: lang === "ar" ? p.name_ar : p.name_en }))}
              label={t("explore.chooseProject")}
              hideLabel
            />
          ) : (
            <T variant="display" testID="project-name">{project ? (lang === "ar" ? project.name_ar : project.name_en) : "…"}</T>
          )}
          {project ? <T variant="caption" tone="muted">{lang === "ar" ? project.city_ar : project.city_en}</T> : null}
        </View>
        {status === "signedIn" ? (
          <View>
            <IconButton icon="notifications-outline" label={t("notifications.title")} onPress={() => router.push("/notifications")} background={colors.surface} />
            {notifications.data?.unread ? (
              <View style={[styles.dot, { backgroundColor: colors.danger }]} accessibilityLabel={`${notifications.data.unread}`} />
            ) : null}
          </View>
        ) : (
          <Button title={t("common.signIn")} size="sm" variant="outline" onPress={() => router.push("/login")} />
        )}
      </View>
      <TextField
        value={q}
        onChangeText={setQ}
        placeholder={t("explore.searchPlaceholder")}
        returnKeyType="search"
        icon="search-outline"
        accessibilityLabel={t("explore.searchPlaceholder")}
        testID="search-input"
      />
      <Segmented
        value={filters.purpose ?? "all"}
        onChange={(v) => setFilters((f) => ({ ...f, purpose: v === "all" ? undefined : v, price_min: undefined, price_max: undefined }))}
        options={[
          { value: "all", label: t("explore.all") },
          { value: "sale", label: t("explore.buy") },
          { value: "rent", label: t("explore.rent") },
        ]}
        testID="purpose-segment"
      />
      {districts.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.bleed} accessibilityLabel={t("filters.district")}>
          <QuickChip label={t("explore.allDistricts")} active={!filters.district_id} onPress={() => setFilters((f) => ({ ...f, district_id: undefined, group_code: undefined }))} />
          {districts.map((d) => (
            <QuickChip
              key={d.id}
              label={lang === "ar" ? d.name_ar : d.name_en}
              active={filters.district_id === d.id}
              onPress={() => setFilters((f) => ({ ...f, district_id: f.district_id === d.id ? undefined : d.id, group_code: undefined }))}
              testID={`district-${d.code}`}
            />
          ))}
        </ScrollView>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.bleed} accessibilityLabel={t("explore.quick")}>
        {quick.map((c) => (
          <QuickChip key={c.key} label={c.label} icon={c.icon} active={c.active} onPress={c.onPress} testID={c.testID} outlined />
        ))}
      </ScrollView>
      {savedName ? (
        <Notice tone="success" testID="search-saved">
          <T variant="caption">{t("savedSearch.savedAs", { name: savedName })}</T>
          <Button title={t("savedSearch.viewAll")} variant="ghost" size="sm" onPress={() => router.push("/saved-searches")} style={{ alignSelf: "flex-start" }} testID="view-saved-searches" />
        </Notice>
      ) : null}
      <View style={[styles.toolRow, { marginTop: spacing.xs }]}>
        {query.isSuccess ? <T variant="title" testID="results-count">{t("explore.results", { count: total })}</T> : <View />}
        <View style={{ minWidth: 168 }}>
          <Select<SortKey>
            value={filters.sort}
            onChange={(v) => v && setFilters((f) => ({ ...f, sort: v }))}
            options={SORT_KEYS.map((k) => ({ value: k, label: t(`sort.${k}`) }))}
            label={t("explore.sortBy")}
            hideLabel
            testID="sort-select"
          />
        </View>
      </View>
      {activeCount ? (
        <Button
          title={t("explore.clearFilters")}
          variant="ghost"
          size="sm"
          icon="close-circle-outline"
          style={{ alignSelf: "flex-start" }}
          onPress={() => setFilters(emptyFilters({ project_id: filters.project_id, purpose: filters.purpose, sort: filters.sort, q: filters.q }))}
        />
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.xl, paddingBottom: 112 }}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            onPress={() => router.push(`/listing/${item.id}`)}
            favorite={favIds.has(item.id)}
            onToggleFavorite={() => onFavorite(item.id)}
            compared={compare.has(item.id)}
            onToggleCompare={() => compare.toggle(item.id)}
          />
        )}
        onEndReachedThreshold={0.5}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && void query.fetchNextPage()}
        refreshControl={<RefreshControl refreshing={query.isRefetching && !query.isFetchingNextPage} onRefresh={() => void query.refetch()} tintColor={colors.primary} />}
        ListEmptyComponent={
          query.isPending || projects.isPending ? (
            <ListSkeleton count={2} />
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : projects.isError ? (
            <ErrorState error={projects.error} onRetry={() => void projects.refetch()} />
          ) : (
            <EmptyState
              icon="search-outline"
              title={t("explore.noResults")}
              body={t("explore.noResultsBody")}
              actionLabel={activeCount || filters.q ? t("explore.clearFilters") : undefined}
              onAction={() => {
                setQ("");
                setFilters(emptyFilters({ project_id: filters.project_id, purpose: filters.purpose }));
              }}
            />
          )
        }
        ListFooterComponent={
          query.isFetchingNextPage ? <LoadingState /> : query.isError && items.length ? <ErrorState error={query.error} onRetry={() => void query.fetchNextPage()} /> : undefined
        }
      />
      <CompareBar />
      <SearchNameModal
        visible={saving}
        title={t("savedSearch.saveTitle")}
        initialName={defaultSearchName}
        withAlerts
        busy={createSaved.isPending}
        error={createSaved.isError ? errorMessage(createSaved.error, t) : null}
        onCancel={() => setSaving(false)}
        onSubmit={(name, alerts) =>
          createSaved.mutate(
            { name, filters: toSearchFilters(filters), alerts_enabled: alerts },
            {
              onSuccess: (s) => {
                setSaving(false);
                setSavedName(s.name);
              },
            },
          )
        }
      />
    </SafeAreaView>
  );
}

/** Natural district order: B1, B2 … B15, then V1 … V4, then named areas (e.g. Privado). */
function naturalDistrict(a: { code: string }, b: { code: string }) {
  const parse = (c: string) => {
    const m = /^([A-Za-z]+)(\d+)$/.exec(c);
    return m ? { p: m[1], n: Number(m[2]) } : { p: `~${c}`, n: 0 };
  };
  const x = parse(a.code), y = parse(b.code);
  return x.p === y.p ? x.n - y.n : x.p < y.p ? -1 : 1;
}

/** Pill filter chip used in the horizontal quick-filter and district rows. */
function QuickChip({ label, icon, active, onPress, outlined, testID }: { label: string; icon?: IconName; active: boolean; onPress: () => void; outlined?: boolean; testID?: string }) {
  const { colors, radii } = useTheme();
  const fg = active ? colors.onPrimary : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      testID={testID}
      style={({ pressed }) => [
        styles.chip,
        {
          borderRadius: radii.pill,
          backgroundColor: active ? colors.primary : outlined ? colors.surface : colors.surfaceMuted,
          borderColor: active ? colors.primary : outlined ? colors.border : "transparent",
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <Icon name={icon} size={16} color={fg} /> : null}
      <T variant="label" style={{ color: fg, fontSize: 13 }} numberOfLines={1}>{label}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: { gap: 8, paddingHorizontal: 16 },
  bleed: { marginHorizontal: -16, flexGrow: 0 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, minHeight: 38, borderWidth: 1 },
  topRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  toolRow: { flexDirection: "row", alignItems: "center", gap: 10, justifyContent: "space-between" },
  dot: { position: "absolute", top: 8, end: 8, width: 10, height: 10, borderRadius: 5 },
});
