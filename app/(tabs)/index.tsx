import { useCallback } from "react";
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
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { LADDER_DATA, getStyleColor as getLessonStyleColor } from "@/lib/lessons";
import { CHORD_CHANGES, SONGS, CHARTS, getStyleColor } from "@/lib/banks";
import { useResponsive } from "@/hooks/useResponsive";

type ScrollerSection = {
  key: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  detachTo: string;
  cards: {
    id: string;
    primary: string;
    secondary: string;
    tag: string;
    tagColor: string;
  }[];
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { width, contentMaxWidth, contentPadding, isMobile } = useResponsive();
  const sideInset = Math.max(contentPadding, (width - contentMaxWidth) / 2 + contentPadding);
  const cardWidth = isMobile ? 220 : 260;

  const haptic = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const sections: ScrollerSection[] = [
    {
      key: "ladder",
      title: "Learning Ladder",
      subtitle: "Seven rungs from first sounds to spontaneous composition.",
      icon: "trending-up",
      accent: theme.accent,
      detachTo: "/(tabs)/lessons",
      cards: LADDER_DATA.map((rung) => ({
        id: `rung-${rung.rung}`,
        primary: `Rung ${rung.rung}`,
        secondary: rung.title,
        tag: rung.lessons[0]?.style ?? "composition",
        tagColor: getLessonStyleColor(rung.lessons[0]?.style ?? "composition"),
      })),
    },
    {
      key: "chord-changes",
      title: "Chord Changes",
      subtitle: "Progressions to internalize and remix.",
      icon: "git-branch",
      accent: Colors.dark.jazz,
      detachTo: "/bank/chord-changes",
      cards: CHORD_CHANGES.map((c) => ({
        id: c.id,
        primary: c.name,
        secondary: c.numerals,
        tag: c.style,
        tagColor: getStyleColor(c.style),
      })),
    },
    {
      key: "songs",
      title: "Song Bank",
      subtitle: "Pieces to learn, dissect, reinterpret.",
      icon: "musical-notes",
      accent: Colors.dark.pop,
      detachTo: "/bank/songs",
      cards: SONGS.map((s) => ({
        id: s.id,
        primary: s.title,
        secondary: `${s.artist} · ${s.key}`,
        tag: s.style,
        tagColor: getStyleColor(s.style),
      })),
    },
    {
      key: "charts",
      title: "Chart Bank",
      subtitle: "Voicings, scales, moveable shapes.",
      icon: "grid",
      accent: Colors.dark.composition,
      detachTo: "/bank/charts",
      cards: CHARTS.map((c) => ({
        id: c.id,
        primary: c.title,
        secondary: c.description,
        tag: c.category,
        tagColor: getStyleColor(c.style),
      })),
    },
  ];

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 16 + webTopInset,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.contentWrap, { maxWidth: contentMaxWidth, paddingHorizontal: contentPadding }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.greeting, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Welcome back
              </Text>
              <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                Maestro
              </Text>
            </View>
            <Pressable
              onPress={() => {
                haptic();
                router.push("/about");
              }}
              style={({ pressed }) => [
                styles.iconButton,
                { backgroundColor: theme.surface, borderColor: theme.borderLight, opacity: pressed ? 0.7 : 1 },
              ]}
              testID="about-button"
            >
              <Ionicons name="information-circle-outline" size={22} color={theme.accent} />
            </Pressable>
          </View>
        </View>

        {sections.map((section) => (
          <View key={section.key} style={styles.section}>
            <View style={[styles.sectionHeaderWrap, { maxWidth: contentMaxWidth, paddingHorizontal: contentPadding }]}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: section.accent + "26" }]}>
                    <Ionicons name={section.icon} size={18} color={section.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                      {section.title}
                    </Text>
                    <Text style={[styles.sectionSubtitle, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                      {section.subtitle}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    haptic();
                    router.push(section.detachTo as never);
                  }}
                  style={({ pressed }) => [
                    styles.detachButton,
                    { backgroundColor: theme.surface, borderColor: theme.borderLight, opacity: pressed ? 0.7 : 1 },
                  ]}
                  testID={`detach-${section.key}`}
                >
                  <Ionicons name="open-outline" size={14} color={theme.accent} />
                  <Text style={[styles.detachText, { color: theme.accent, fontFamily: "DMSans_600SemiBold" }]}>
                    Open
                  </Text>
                </Pressable>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ width: "100%" }}
              contentContainerStyle={[
                styles.scrollerContent,
                { paddingLeft: sideInset, paddingRight: sideInset },
              ]}
            >
              {section.cards.map((card) => (
                <Pressable
                  key={card.id}
                  onPress={() => {
                    haptic();
                    router.push(section.detachTo as never);
                  }}
                  style={({ pressed }) => [
                    styles.scrollerCard,
                    {
                      width: cardWidth,
                      backgroundColor: theme.surface,
                      borderColor: theme.borderLight,
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={[card.tagColor + "22", "transparent"]}
                    style={styles.cardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                  <View style={[styles.tagPill, { backgroundColor: card.tagColor + "26" }]}>
                    <View style={[styles.tagDot, { backgroundColor: card.tagColor }]} />
                    <Text style={[styles.tagText, { color: card.tagColor, fontFamily: "DMSans_600SemiBold" }]}>
                      {card.tag}
                    </Text>
                  </View>
                  <Text
                    style={[styles.cardPrimary, { color: theme.text, fontFamily: "DMSans_700Bold" }]}
                    numberOfLines={2}
                  >
                    {card.primary}
                  </Text>
                  <Text
                    style={[styles.cardSecondary, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}
                    numberOfLines={3}
                  >
                    {card.secondary}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { alignItems: "center" },
  contentWrap: { width: "100%", alignSelf: "center" },
  header: { marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  greeting: { fontSize: 15, marginBottom: 4 },
  title: { fontSize: 32 },

  section: { marginTop: 24, width: "100%", alignItems: "center" },
  sectionHeaderWrap: { width: "100%", alignSelf: "center" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 12,
  },
  sectionTitleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontSize: 19 },
  sectionSubtitle: { fontSize: 13, marginTop: 1 },
  detachButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  detachText: { fontSize: 13 },

  scrollerContent: { gap: 12, paddingVertical: 4 },
  scrollerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  cardGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 80,
  },
  tagPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 },
  cardPrimary: { fontSize: 17, marginBottom: 6 },
  cardSecondary: { fontSize: 13, lineHeight: 19 },
});
