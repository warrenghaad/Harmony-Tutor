import { useState, useCallback } from "react";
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
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { LADDER_DATA, getStyleColor } from "@/lib/lessons";
import { useResponsive } from "@/hooks/useResponsive";

export default function LessonsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding, isTabletOrLarger, isDesktop } = useResponsive();
  const { lessonProgress, getCompletedCountForRung } = useApp();
  const [expandedRung, setExpandedRung] = useState<number | null>(5);

  const isLessonCompleted = useCallback(
    (lessonId: string) => lessonProgress.some((p) => p.lessonId === lessonId && p.completed),
    [lessonProgress]
  );

  const handleLessonPress = useCallback((lessonId: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/lesson/[id]", params: { id: lessonId } });
  }, []);

  const toggleRung = useCallback((rung: number) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedRung((prev) => (prev === rung ? null : rung));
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
        <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          Learning Ladder
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
          From counterpoint to personal language
        </Text>

        {LADDER_DATA.map((rung) => {
          const completed = getCompletedCountForRung(rung.rung);
          const total = rung.lessons.length;
          const isExpanded = expandedRung === rung.rung;
          const progress = total > 0 ? completed / total : 0;

          return (
            <View key={rung.rung} style={styles.rungContainer}>
              <Pressable
                onPress={() => toggleRung(rung.rung)}
                style={({ pressed }) => [
                  styles.rungHeader,
                  {
                    backgroundColor: isExpanded ? theme.surfaceElevated : theme.surface,
                    borderColor: isExpanded ? theme.accent : theme.borderLight,
                    borderWidth: 1,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View style={[styles.rungNumberBadge, { backgroundColor: theme.accentDim }]}>
                  <Text style={[styles.rungNum, { color: theme.accent, fontFamily: "DMSans_700Bold" }]}>
                    {rung.rung}
                  </Text>
                </View>
                <View style={styles.rungHeaderInfo}>
                  <Text style={[styles.rungTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
                    {rung.title}
                  </Text>
                  <Text style={[styles.rungMindset, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]} numberOfLines={1}>
                    {rung.mindset}
                  </Text>
                  <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: theme.accent,
                          width: `${progress * 100}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
                <Ionicons
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={theme.textTertiary}
                />
              </Pressable>

              {isExpanded && (
                <View style={styles.lessonsContainer}>
                  <Text style={[styles.rungDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                    {rung.description}
                  </Text>

                  <View style={styles.readyWhenContainer}>
                    <Text style={[styles.readyWhenTitle, { color: theme.textTertiary, fontFamily: "DMSans_500Medium" }]}>
                      You're ready for the next rung when:
                    </Text>
                    {rung.readyWhen.map((text, i) => (
                      <View key={i} style={styles.readyWhenItem}>
                        <Ionicons name="checkmark-circle" size={14} color={theme.accent} />
                        <Text style={[styles.readyWhenText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                          {text}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={isTabletOrLarger ? styles.lessonsGridWide : undefined}>
                  {rung.lessons.map((lesson) => {
                    const done = isLessonCompleted(lesson.id);
                    const styleColor = getStyleColor(lesson.style);

                    return (
                      <Pressable
                        key={lesson.id}
                        onPress={() => handleLessonPress(lesson.id)}
                        style={({ pressed }) => [
                          styles.lessonCard,
                          isTabletOrLarger && styles.lessonCardWide,
                          {
                            backgroundColor: theme.surface,
                            borderColor: done ? Colors.dark.success : theme.borderLight,
                            borderWidth: 1,
                            opacity: pressed ? 0.85 : 1,
                            transform: [{ scale: pressed ? 0.98 : 1 }],
                          },
                        ]}
                      >
                        <View style={[styles.styleTag, { backgroundColor: styleColor }]}>
                          <Text style={[styles.styleTagText, { fontFamily: "DMSans_500Medium" }]}>
                            {lesson.style}
                          </Text>
                        </View>
                        <Text style={[styles.lessonTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
                          {lesson.title}
                        </Text>
                        <Text style={[styles.lessonDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                          {lesson.description}
                        </Text>
                        <View style={styles.conceptTags}>
                          {lesson.concepts.map((c, i) => (
                            <View key={i} style={[styles.conceptTag, { backgroundColor: theme.accentDim }]}>
                              <Text style={[styles.conceptTagText, { color: theme.accent, fontFamily: "DMSans_400Regular" }]}>
                                {c}
                              </Text>
                            </View>
                          ))}
                        </View>
                        {done && (
                          <View style={styles.completedBadge}>
                            <Ionicons name="checkmark-circle" size={16} color={Colors.dark.success} />
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                  </View>
                </View>
              )}
            </View>
          );
        })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { alignItems: "center" },
  contentWrap: { width: "100%", alignSelf: "center" },
  title: { fontSize: 28, marginBottom: 4 },
  subtitle: { fontSize: 15, marginBottom: 24 },
  rungContainer: { marginBottom: 12 },
  rungHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
  },
  rungNumberBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rungNum: { fontSize: 18 },
  rungHeaderInfo: { flex: 1 },
  rungTitle: { fontSize: 16, marginBottom: 2 },
  rungMindset: { fontSize: 12, marginBottom: 6 },
  progressBar: {
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  lessonsContainer: { paddingLeft: 10, paddingTop: 12, gap: 10 },
  lessonsGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  rungDesc: { fontSize: 14, lineHeight: 20, marginBottom: 8, paddingHorizontal: 6 },
  readyWhenContainer: {
    paddingHorizontal: 6,
    marginBottom: 8,
    gap: 4,
  },
  readyWhenTitle: { fontSize: 12, textTransform: "uppercase" as const, letterSpacing: 0.5, marginBottom: 4 },
  readyWhenItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  readyWhenText: { fontSize: 13, flex: 1 },
  lessonCard: {
    padding: 16,
    borderRadius: 12,
    position: "relative",
  },
  lessonCardWide: {
    flex: 1,
    minWidth: 280,
    maxWidth: "48%",
  },
  styleTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  styleTagText: { fontSize: 11, color: "#fff", textTransform: "capitalize" as const },
  lessonTitle: { fontSize: 16, marginBottom: 4 },
  lessonDesc: { fontSize: 13, lineHeight: 18, marginBottom: 10 },
  conceptTags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  conceptTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  conceptTagText: { fontSize: 11 },
  completedBadge: {
    position: "absolute",
    top: 16,
    right: 16,
  },
});
