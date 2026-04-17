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
import { router, Stack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { useResponsive } from "@/hooks/useResponsive";

type Section = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  bullets?: string[];
};

const PURPOSE: Section = {
  icon: "compass",
  title: "Purpose",
  body:
    "Maestro is a personal music tutor built around one learner — you. It's an AI-guided companion that meets you where you are on the guitar and walks with you through harmony, rhythm, voice-leading, and spontaneous composition. It's not a course you finish; it's a practice partner you keep.",
};

const PHILOSOPHY: Section = {
  icon: "bulb",
  title: "Learning Philosophy",
  body:
    "Maestro is built on three structural ideas you asked me to honor in everything it does:",
  bullets: [
    "The Learning Ladder — 7 progressive rungs from first sounds to spontaneous composition. You're at Rung 5 (Voice-Leading Harmony, chromatic planing).",
    "The 3-Layer System — every exercise lives in Body State (how your hands feel), Concept (what you're learning), and Musical Output (what comes out).",
    "The Grid — motif stays fixed, bass moves, harmony emerges. The simplest possible engine for endless composition.",
  ],
};

const TREMOR: Section = {
  icon: "hand-left",
  title: "Tremor-Aware Design",
  body:
    "You have essential tremor, so Maestro never asks for what your hands can't reliably give. Exercises favor adjacent strings, legato and slides over rapid picking, and your thumb as a steady bass voice. Difficulty is measured in musicality, not micro-precision.",
};

const STYLES: Section = {
  icon: "albums",
  title: "Across Every Style",
  body:
    "Lessons span classical, jazz, pop, and pure spontaneous composition — the same musical principles, different vocabularies. You can pick a rung, a style, and a topic before each conversation so Maestro speaks the right dialect for the moment.",
};

const STACK: Section = {
  icon: "construct",
  title: "How It's Built",
  body: "What I built for you, following your direction:",
  bullets: [
    "Mobile + desktop from one Expo React Native codebase — works on phone, tablet, and a wide desktop browser.",
    "ChatGPT (via Replit's AI integration) powers the tutor — billed to your Replit credits, not a separate API key.",
    "All your data lives on-device — conversations, lessons, practice logs. No login required.",
    "DM Sans typography, midnight navy + amber gold palette, automatic light/dark mode.",
    "Responsive layouts that center content and shift to multi-column grids on larger screens.",
  ],
};

const PROMISE: Section = {
  icon: "heart",
  title: "The Promise",
  body:
    "Maestro stays patient. It doesn't grade you. It listens for what you're actually trying to express and helps you get there one small, playable step at a time.",
};

const SECTIONS: Section[] = [PURPOSE, PHILOSOPHY, TREMOR, STYLES, STACK, PROMISE];

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding } = useResponsive();

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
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
            testID="about-back-button"
          >
            <Ionicons name="chevron-back" size={22} color={theme.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
            About Maestro
          </Text>
          <View style={styles.backButton} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 60, paddingHorizontal: contentPadding },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.contentWrap, { maxWidth: contentMaxWidth }]}>
          <LinearGradient
            colors={isDark ? ["#1A1F35", "#141827"] : ["#F8F4ED", "#F0ECE3"]}
            style={[styles.heroCard, { borderColor: theme.borderLight }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={[styles.heroBadge, { backgroundColor: theme.accent }]}>
              <Ionicons name="musical-notes" size={28} color="#fff" />
            </View>
            <Text style={[styles.heroTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              Maestro
            </Text>
            <Text style={[styles.heroTagline, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
              Your personal music tutor
            </Text>
          </LinearGradient>

          {SECTIONS.map((section) => (
            <View
              key={section.title}
              style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.borderLight }]}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: theme.accentDim }]}>
                  <Ionicons name={section.icon} size={20} color={theme.accent} />
                </View>
                <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
                  {section.title}
                </Text>
              </View>
              <Text style={[styles.sectionBody, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                {section.body}
              </Text>
              {section.bullets ? (
                <View style={styles.bulletList}>
                  {section.bullets.map((b, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: theme.accent }]} />
                      <Text style={[styles.bulletText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                        {b}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}

          <Text style={[styles.footer, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]}>
            Built for one player, with care.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: {
    paddingBottom: 14,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  headerInner: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 17 },
  scrollContent: { paddingTop: 20, alignItems: "center" },
  contentWrap: { width: "100%" },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    marginBottom: 20,
  },
  heroBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroTitle: { fontSize: 32, marginBottom: 4 },
  heroTagline: { fontSize: 15 },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontSize: 18 },
  sectionBody: { fontSize: 15, lineHeight: 22 },
  bulletList: { marginTop: 12, gap: 10 },
  bulletRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  bulletText: { flex: 1, fontSize: 14, lineHeight: 21 },
  footer: { textAlign: "center", fontSize: 13, marginTop: 12 },
});
