import { useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams, Stack } from "expo-router";
import Colors from "@/constants/colors";
import { useResponsive } from "@/hooks/useResponsive";
import {
  CHORD_CHANGES,
  SONGS,
  CHARTS,
  getChange,
  getSong,
  getChart,
  getStyleColor,
  type Style,
} from "@/lib/banks";

type BankType = "chord-changes" | "songs" | "charts";

const TITLES: Record<BankType, string> = {
  "chord-changes": "Chord Changes",
  songs: "Song Bank",
  charts: "Chart Bank",
};

const SUBTITLES: Record<BankType, string> = {
  "chord-changes": "Progressions and the songs and charts that bring them alive.",
  songs: "Pieces with their chord changes and useful chart shapes.",
  charts: "Voicings and shapes paired with the changes and songs they fit.",
};

interface RelatedRef {
  id: string;
  label: string;
  bank: BankType;
}

interface ItemRow {
  id: string;
  primary: string;
  secondary: string;
  meta: string;
  body: string;
  sub: string;
  style: Style;
  rung: number;
  related: RelatedRef[];
}

export default function BankDetail() {
  const { type, focus } = useLocalSearchParams<{ type: string; focus?: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding, isTabletOrLarger } = useResponsive();
  const bankType = (type as BankType) ?? "chord-changes";

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  }, []);

  const items = useMemo<ItemRow[]>(() => {
    if (bankType === "chord-changes") {
      return CHORD_CHANGES.map((c) => ({
        id: c.id,
        primary: c.name,
        secondary: c.numerals,
        meta: `${c.key} · ${c.style} · Rung ${c.rung}`,
        body: c.feel,
        sub: c.voicings,
        style: c.style,
        rung: c.rung,
        related: [
          ...c.songIds.map((id) => {
            const s = getSong(id);
            return s ? { id, label: s.title, bank: "songs" as BankType } : null;
          }),
          ...c.chartIds.map((id) => {
            const ch = getChart(id);
            return ch ? { id, label: ch.title, bank: "charts" as BankType } : null;
          }),
        ].filter(Boolean) as RelatedRef[],
      }));
    }
    if (bankType === "songs") {
      return SONGS.map((s) => ({
        id: s.id,
        primary: s.title,
        secondary: s.artist,
        meta: `${s.key} · ${s.style} · Rung ${s.rung}`,
        body: s.notes,
        sub: s.changes,
        style: s.style,
        rung: s.rung,
        related: [
          ...s.changeIds.map((id) => {
            const c = getChange(id);
            return c ? { id, label: c.name, bank: "chord-changes" as BankType } : null;
          }),
          ...s.chartIds.map((id) => {
            const ch = getChart(id);
            return ch ? { id, label: ch.title, bank: "charts" as BankType } : null;
          }),
        ].filter(Boolean) as RelatedRef[],
      }));
    }
    return CHARTS.map((c) => ({
      id: c.id,
      primary: c.title,
      secondary: c.category,
      meta: `${c.style} · Rung ${c.rung}`,
      body: c.description,
      sub: c.diagram,
      style: c.style,
      rung: c.rung,
      related: [
        ...c.changeIds.map((id) => {
          const cc = getChange(id);
          return cc ? { id, label: cc.name, bank: "chord-changes" as BankType } : null;
        }),
        ...c.songIds.map((id) => {
          const s = getSong(id);
          return s ? { id, label: s.title, bank: "songs" as BankType } : null;
        }),
      ].filter(Boolean) as RelatedRef[],
    }));
  }, [bankType]);

  const handleRelated = useCallback((ref: RelatedRef) => {
    router.push({ pathname: "/bank/[type]", params: { type: ref.bank, focus: ref.id } });
  }, []);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        style={[
          styles.headerBar,
          {
            paddingTop: insets.top + 12 + webTopInset,
            paddingHorizontal: contentPadding,
            backgroundColor: theme.background,
            borderBottomColor: theme.borderLight,
          },
        ]}
      >
        <View style={[styles.headerInner, { maxWidth: contentMaxWidth }]}>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: theme.surface, opacity: pressed ? 0.7 : 1 },
            ]}
            testID="bank-back-button"
          >
            <Ionicons name="chevron-back" size={22} color={theme.text} />
          </Pressable>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              {TITLES[bankType]}
            </Text>
            <Text style={[styles.headerSub, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              {SUBTITLES[bankType]}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 80, paddingHorizontal: contentPadding },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.contentWrap, { maxWidth: contentMaxWidth }]}>
          <View style={[styles.list, isTabletOrLarger && styles.listWide]}>
            {items.map((item) => {
              const isFocused = focus === item.id;
              return (
                <View
                  key={item.id}
                  style={[
                    styles.itemCard,
                    isTabletOrLarger && styles.itemCardWide,
                    {
                      backgroundColor: theme.surface,
                      borderColor: isFocused ? theme.accent : theme.borderLight,
                      borderWidth: isFocused ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.itemTop}>
                    <View style={[styles.styleDot, { backgroundColor: getStyleColor(item.style) }]} />
                    <Text style={[styles.itemMeta, { color: theme.textTertiary, fontFamily: "DMSans_500Medium" }]}>
                      {item.meta}
                    </Text>
                  </View>
                  <Text style={[styles.itemPrimary, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                    {item.primary}
                  </Text>
                  <Text style={[styles.itemSecondary, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
                    {item.secondary}
                  </Text>
                  <Text style={[styles.itemBody, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                    {item.body}
                  </Text>
                  <View style={[styles.subBox, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
                    <Text style={[styles.subText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
                      {item.sub}
                    </Text>
                  </View>

                  {item.related.length > 0 && (
                    <View style={styles.relatedSection}>
                      <Text style={[styles.relatedLabel, { color: theme.textTertiary, fontFamily: "DMSans_600SemiBold" }]}>
                        RELATED
                      </Text>
                      <View style={styles.relatedRow}>
                        {item.related.map((ref) => (
                          <Pressable
                            key={`${ref.bank}-${ref.id}`}
                            onPress={() => handleRelated(ref)}
                            style={({ pressed }) => [
                              styles.relatedChip,
                              {
                                backgroundColor: theme.surfaceElevated,
                                borderColor: theme.borderLight,
                                opacity: pressed ? 0.7 : 1,
                              },
                            ]}
                          >
                            <Ionicons
                              name={
                                ref.bank === "chord-changes"
                                  ? "git-branch"
                                  : ref.bank === "songs"
                                  ? "musical-notes"
                                  : "grid"
                              }
                              size={12}
                              color={theme.accent}
                            />
                            <Text
                              style={[styles.relatedChipText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}
                              numberOfLines={1}
                            >
                              {ref.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: { paddingBottom: 14, borderBottomWidth: 1, alignItems: "center" },
  headerInner: { width: "100%", flexDirection: "row", alignItems: "center" },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22 },
  headerSub: { fontSize: 13, marginTop: 2 },
  scrollContent: { paddingTop: 16, alignItems: "center" },
  contentWrap: { width: "100%" },
  list: { gap: 12 },
  listWide: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  itemCard: { borderRadius: 16, padding: 18 },
  itemCardWide: { width: "48%", flexGrow: 0 },
  itemTop: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  styleDot: { width: 8, height: 8, borderRadius: 4 },
  itemMeta: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  itemPrimary: { fontSize: 19, marginBottom: 2 },
  itemSecondary: { fontSize: 14, marginBottom: 8 },
  itemBody: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  subBox: { borderWidth: 1, borderRadius: 10, padding: 12 },
  subText: { fontSize: 13, lineHeight: 19 },
  relatedSection: { marginTop: 14 },
  relatedLabel: { fontSize: 11, letterSpacing: 0.8, marginBottom: 8 },
  relatedRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  relatedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
  },
  relatedChipText: { fontSize: 12, flexShrink: 1 },
});
