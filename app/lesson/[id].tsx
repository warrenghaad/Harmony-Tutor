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
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { getLessonById, getRungForLesson, getStyleColor } from "@/lib/lessons";
import { useResponsive } from "@/hooks/useResponsive";

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding } = useResponsive();
  const { lessonProgress, updateLessonProgress, createConversation } = useApp();

  const lesson = id ? getLessonById(id) : undefined;
  const rung = id ? getRungForLesson(id) : undefined;
  const progress = lessonProgress.find((p) => p.lessonId === id);
  const isCompleted = progress?.completed ?? false;
  const [notes, setNotes] = useState(progress?.notes ?? "");

  const handleToggleComplete = useCallback(async () => {
    if (!id || !lesson) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateLessonProgress({
      lessonId: id,
      style: lesson.style,
      rung: lesson.rung,
      completed: !isCompleted,
      completedAt: !isCompleted ? Date.now() : undefined,
      notes,
    });
  }, [id, lesson, isCompleted, notes, updateLessonProgress]);

  const handleStartChat = useCallback(async () => {
    if (!lesson) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const convo = await createConversation(lesson.title, {
      style: lesson.style,
      title: lesson.title,
      rung: lesson.rung,
    });
    router.push({ pathname: "/chat/[id]", params: { id: convo.id } });
  }, [lesson, createConversation]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!lesson || !rung) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset }]}>
          <Pressable onPress={() => router.back()} style={styles.backButton} testID="lesson-back-button">
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
        </View>
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            Lesson not found
          </Text>
        </View>
      </View>
    );
  }

  const styleColor = getStyleColor(lesson.style);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset, borderBottomColor: theme.borderLight }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} testID="lesson-back-button">
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]} numberOfLines={1}>
          Rung {rung.rung}: {rung.title}
        </Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100, paddingHorizontal: contentPadding }]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={{ width: "100%", maxWidth: contentMaxWidth, alignSelf: "center" }}>
        <View style={styles.titleSection}>
          <View style={[styles.styleTag, { backgroundColor: styleColor }]}>
            <Text style={[styles.styleTagText, { fontFamily: "DMSans_500Medium" }]}>
              {lesson.style}
            </Text>
          </View>
          <Text style={[styles.lessonTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            {lesson.title}
          </Text>
          <Text style={[styles.lessonDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            {lesson.description}
          </Text>
        </View>

        <View style={[styles.storyCard, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="book-outline" size={18} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              The Story
            </Text>
          </View>
          <Text style={[styles.storyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            {lesson.storyPrompt}
          </Text>
        </View>

        <View style={[styles.conceptsCard, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb-outline" size={18} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              Key Concepts
            </Text>
          </View>
          <View style={styles.conceptsList}>
            {lesson.concepts.map((concept, i) => (
              <View key={i} style={[styles.conceptItem, { backgroundColor: theme.accentDim }]}>
                <Text style={[styles.conceptItemText, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
                  {concept}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.exploreCard, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="compass-outline" size={18} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              Explore
            </Text>
          </View>
          {lesson.explorePrompts.map((prompt, i) => (
            <View key={i} style={styles.exploreItem}>
              <View style={[styles.exploreNumber, { backgroundColor: theme.accentDim }]}>
                <Text style={[styles.exploreNumberText, { color: theme.accent, fontFamily: "DMSans_600SemiBold" }]}>
                  {i + 1}
                </Text>
              </View>
              <Text style={[styles.exploreText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                {prompt}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.reflectionCard, { backgroundColor: theme.accentDim, borderColor: theme.accent }]}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={theme.accent} />
          <Text style={[styles.reflectionLabel, { color: theme.accent, fontFamily: "DMSans_600SemiBold" }]}>
            Reflection
          </Text>
          <Text style={[styles.reflectionText, { color: theme.text, fontFamily: "DMSans_400Regular" }]}>
            {lesson.reflectionQuestion}
          </Text>
        </View>

        <View style={styles.actionsContainer}>
          <Pressable
            onPress={handleStartChat}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: theme.accent,
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
            testID="lesson-chat-button"
          >
            <Ionicons name="chatbubble" size={18} color="#fff" />
            <Text style={[styles.actionButtonText, { fontFamily: "DMSans_600SemiBold" }]}>
              Discuss with Maestro
            </Text>
          </Pressable>

          <Pressable
            onPress={handleToggleComplete}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: isCompleted ? Colors.dark.success : theme.surfaceElevated,
                borderColor: isCompleted ? Colors.dark.success : theme.borderLight,
                borderWidth: isCompleted ? 0 : 1,
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
            testID="lesson-complete-button"
          >
            <Ionicons
              name={isCompleted ? "checkmark-circle" : "checkmark-circle-outline"}
              size={18}
              color={isCompleted ? "#fff" : theme.textSecondary}
            />
            <Text
              style={[
                styles.actionButtonText,
                {
                  color: isCompleted ? "#fff" : theme.textSecondary,
                  fontFamily: "DMSans_600SemiBold",
                },
              ]}
            >
              {isCompleted ? "Completed" : "Mark Complete"}
            </Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    textAlign: "center",
  },
  scrollContent: {
    paddingTop: 20,
  },
  titleSection: {
    marginBottom: 20,
  },
  styleTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },
  styleTagText: {
    fontSize: 12,
    color: "#fff",
    textTransform: "capitalize" as const,
  },
  lessonTitle: {
    fontSize: 26,
    marginBottom: 8,
  },
  lessonDesc: {
    fontSize: 15,
    lineHeight: 22,
  },
  storyCard: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
  },
  storyText: {
    fontSize: 15,
    lineHeight: 24,
    fontStyle: "italic",
  },
  conceptsCard: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  conceptsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  conceptItem: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  conceptItemText: {
    fontSize: 13,
  },
  exploreCard: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  exploreItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  exploreNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  exploreNumberText: {
    fontSize: 14,
  },
  exploreText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    paddingTop: 4,
  },
  reflectionCard: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
    gap: 8,
  },
  reflectionLabel: {
    fontSize: 14,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  reflectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
  actionsContainer: {
    gap: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 15,
    color: "#fff",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
  },
});
