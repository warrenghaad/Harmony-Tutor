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
import { useApp } from "@/contexts/AppContext";
import { LADDER_DATA, getStyleColor } from "@/lib/lessons";
import { useResponsive } from "@/hooks/useResponsive";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding, isTabletOrLarger, isDesktop } = useResponsive();
  const {
    lessonProgress,
    practiceEntries,
    conversations,
    getCompletedCountForRung,
    getTotalPracticeMinutes,
    getRecentPractice,
  } = useApp();

  const totalMinutes = getTotalPracticeMinutes();
  const recentSessions = getRecentPractice(7);
  const completedLessons = lessonProgress.filter((p) => p.completed).length;
  const totalLessons = LADDER_DATA.reduce((sum, r) => sum + r.lessons.length, 0);

  const currentRung = (() => {
    for (let i = LADDER_DATA.length - 1; i >= 0; i--) {
      if (getCompletedCountForRung(LADDER_DATA[i].rung) > 0) {
        return LADDER_DATA[i];
      }
    }
    return LADDER_DATA[4];
  })();

  const handleNewChat = useCallback(async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(tabs)/chat");
  }, []);

  const handleStartLesson = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(tabs)/lessons");
  }, []);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 16 + webTopInset,
            paddingBottom: insets.bottom + 100,
            paddingHorizontal: contentPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.contentWrap, { maxWidth: contentMaxWidth }]}>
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
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/about");
            }}
            style={({ pressed }) => [
              styles.aboutButton,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderLight,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            testID="about-button"
          >
            <Ionicons name="information-circle-outline" size={22} color={theme.accent} />
          </Pressable>
        </View>

        <LinearGradient
          colors={isDark ? ["#1A1F35", "#141827"] : ["#F8F4ED", "#F0ECE3"]}
          style={[styles.currentRungCard, { borderColor: theme.borderLight }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.rungBadge}>
            <Text style={[styles.rungNumber, { color: theme.accent, fontFamily: "DMSans_700Bold" }]}>
              {currentRung.rung}
            </Text>
          </View>
          <View style={styles.rungInfo}>
            <Text style={[styles.rungLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
              Current Rung
            </Text>
            <Text style={[styles.rungTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              {currentRung.title}
            </Text>
            <Text style={[styles.rungMindset, { color: theme.accent, fontFamily: "DMSans_500Medium" }]} numberOfLines={1}>
              {currentRung.mindset}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.borderLight }]}>
            <Ionicons name="time-outline" size={22} color={theme.accent} />
            <Text style={[styles.statValue, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              {totalMinutes}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Minutes
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.borderLight }]}>
            <Ionicons name="checkmark-circle-outline" size={22} color={Colors.dark.success} />
            <Text style={[styles.statValue, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              {completedLessons}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Lessons
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.borderLight }]}>
            <Ionicons name="flame-outline" size={22} color={Colors.dark.jazz} />
            <Text style={[styles.statValue, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              {recentSessions.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              This Week
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
          Quick Actions
        </Text>

        <View style={[styles.actionsGrid, isTabletOrLarger && styles.actionsGridWide]}>

        <Pressable
          onPress={handleNewChat}
          style={({ pressed }) => [
            styles.actionCard,
            isTabletOrLarger && styles.actionCardWide,
            {
              backgroundColor: theme.accentDim,
              borderColor: theme.accent,
              borderWidth: 1,
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          testID="new-chat-button"
        >
          <View style={[styles.actionIcon, { backgroundColor: theme.accent }]}>
            <Ionicons name="chatbubble" size={20} color="#fff" />
          </View>
          <View style={styles.actionText}>
            <Text style={[styles.actionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              Ask Maestro
            </Text>
            <Text style={[styles.actionSub, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Chat with your AI music tutor
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
        </Pressable>

        <Pressable
          onPress={handleStartLesson}
          style={({ pressed }) => [
            styles.actionCard,
            isTabletOrLarger && styles.actionCardWide,
            {
              backgroundColor: theme.surface,
              borderColor: theme.borderLight,
              borderWidth: 1,
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          testID="start-lesson-button"
        >
          <View style={[styles.actionIcon, { backgroundColor: Colors.dark.classical }]}>
            <Ionicons name="musical-notes" size={20} color="#fff" />
          </View>
          <View style={styles.actionText}>
            <Text style={[styles.actionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              Learning Ladder
            </Text>
            <Text style={[styles.actionSub, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Progressive lessons across 7 rungs
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
        </Pressable>

        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(tabs)/practice");
          }}
          style={({ pressed }) => [
            styles.actionCard,
            isTabletOrLarger && styles.actionCardWide,
            {
              backgroundColor: theme.surface,
              borderColor: theme.borderLight,
              borderWidth: 1,
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
        >
          <View style={[styles.actionIcon, { backgroundColor: Colors.dark.composition }]}>
            <Ionicons name="create" size={20} color="#fff" />
          </View>
          <View style={styles.actionText}>
            <Text style={[styles.actionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              Log Practice
            </Text>
            <Text style={[styles.actionSub, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Track your session and reflect
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
        </Pressable>

        </View>

        <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
          The 3 Layers
        </Text>
        <View style={[styles.layersContainer, isTabletOrLarger && styles.layersContainerWide]}>
          {[
            { icon: "body" as const, label: "Body State", desc: "Am I safe, loose, and continuous?", color: Colors.dark.composition },
            { icon: "bulb" as const, label: "Concept", desc: "What harmonic idea am I inhabiting?", color: Colors.dark.jazz },
            { icon: "musical-note" as const, label: "Musical Output", desc: "Am I already making music?", color: Colors.dark.pop },
          ].map((layer, i) => (
            <View
              key={i}
              style={[
                styles.layerCard,
                isTabletOrLarger && styles.layerCardWide,
                { backgroundColor: theme.surface, borderColor: theme.borderLight },
              ]}
            >
              <View style={[styles.layerDot, { backgroundColor: layer.color }]} />
              <View style={styles.layerText}>
                <Text style={[styles.layerLabel, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
                  {layer.label}
                </Text>
                <Text style={[styles.layerDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                  {layer.desc}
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
  scrollContent: { alignItems: "center" },
  contentWrap: { width: "100%", alignSelf: "center" },
  header: { marginBottom: 24, flexDirection: "row", alignItems: "center", gap: 12 },
  aboutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  greeting: { fontSize: 15, marginBottom: 4 },
  title: { fontSize: 32 },
  currentRungCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  rungBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    marginRight: 14,
  },
  rungNumber: { fontSize: 22 },
  rungInfo: { flex: 1 },
  rungLabel: { fontSize: 12, textTransform: "uppercase" as const, letterSpacing: 1, marginBottom: 2 },
  rungTitle: { fontSize: 18, marginBottom: 2 },
  rungMindset: { fontSize: 13 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  statValue: { fontSize: 24 },
  statLabel: { fontSize: 12 },
  sectionTitle: { fontSize: 18, marginBottom: 14 },
  actionsGrid: {},
  actionsGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  actionCardWide: {
    flex: 1,
    minWidth: 280,
    marginBottom: 0,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  actionText: { flex: 1 },
  actionTitle: { fontSize: 16, marginBottom: 2 },
  actionSub: { fontSize: 13 },
  layersContainer: { gap: 8, marginBottom: 20 },
  layersContainerWide: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  layerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  layerCardWide: { flex: 1, minWidth: 240 },
  layerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 14,
  },
  layerText: { flex: 1 },
  layerLabel: { fontSize: 15, marginBottom: 2 },
  layerDesc: { fontSize: 13 },
});
