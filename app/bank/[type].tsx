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
import { CHORD_CHANGES, SONGS, CHARTS, getStyleColor } from "@/lib/banks";

type BankType = "chord-changes" | "songs" | "charts";

const TITLES: Record<BankType, string> = {
  "chord-changes": "Chord Changes",
  songs: "Song Bank",
  charts: "Chart Bank",
};

const SUBTITLES: Record<BankType, string> = {
  "chord-changes": "Progressions to internalize and remix.",
  songs: "Pieces to learn, dissect, and reinterpret.",
  charts: "Voicings, scales, and moveable shapes.",
};

export default function BankDetail() {
  const { type } = useLocalSearchParams<{ type: string }>();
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

  const items = useMemo(() => {
    if (bankType === "chord-changes")
      return CHORD_CHANGES.map((c) => ({
        id: c.id,
        primary: c.name,
        secondary: c.numerals,
        meta: `${c.key} · ${c.style}`,
        body: c.feel,
        sub: c.voicings,
        style: c.style,
      }));
    if (bankType === "songs")
      return SONGS.map((s) => ({
        id: s.id,
        primary: s.title,
        secondary: s.artist,
        meta: `${s.key} · ${s.style}`,
        body: s.notes,
        sub: s.changes,
        style: s.style,
      }));
    return CHARTS.map((c) => ({
      id: c.id,
      primary: c.title,
      secondary: c.category,
      meta: c.style,
      body: c.description,
      sub: c.diagram,
      style: c.style,
    }));
  }, [bankType]);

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
            {items.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.itemCard,
                  isTabletOrLarger && styles.itemCardWide,
                  { backgroundColor: theme.surface, borderColor: theme.borderLight },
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
              </View>
            ))}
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
  itemCard: { borderRadius: 16, borderWidth: 1, padding: 18 },
  itemCardWide: { width: "48%", flexGrow: 0 },
  itemTop: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  styleDot: { width: 8, height: 8, borderRadius: 4 },
  itemMeta: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  itemPrimary: { fontSize: 19, marginBottom: 2 },
  itemSecondary: { fontSize: 14, marginBottom: 8 },
  itemBody: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  subBox: { borderWidth: 1, borderRadius: 10, padding: 12 },
  subText: { fontSize: 13, lineHeight: 19 },
});
