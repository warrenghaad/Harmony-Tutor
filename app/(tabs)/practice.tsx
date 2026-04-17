import { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  Platform,
  useColorScheme,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { PracticeEntry } from "@/lib/storage";
import { getStyleColor } from "@/lib/lessons";
import { useResponsive } from "@/hooks/useResponsive";

const STYLE_OPTIONS = ["classical", "jazz", "pop", "composition"];
const DURATION_OPTIONS = [5, 10, 15, 20, 30, 45, 60];

export default function PracticeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { practiceEntries, addPracticeEntry, removePracticeEntry, getTotalPracticeMinutes, getRecentPractice } = useApp();
  const { contentMaxWidth, contentPadding, isTabletOrLarger } = useResponsive();

  const [showModal, setShowModal] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState("composition");
  const [selectedDuration, setSelectedDuration] = useState(15);
  const [bodyState, setBodyState] = useState(3);
  const [concept, setConcept] = useState("");
  const [reflection, setReflection] = useState("");
  const [rating, setRating] = useState(3);

  const totalMinutes = getTotalPracticeMinutes();
  const weekSessions = getRecentPractice(7);

  const handleSave = useCallback(async () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await addPracticeEntry({
      date: Date.now(),
      durationMinutes: selectedDuration,
      style: selectedStyle,
      bodyState,
      concept: concept || "Free practice",
      reflection,
      rating,
    });
    setShowModal(false);
    setConcept("");
    setReflection("");
    setBodyState(3);
    setRating(3);
  }, [addPracticeEntry, selectedDuration, selectedStyle, bodyState, concept, reflection, rating]);

  const handleDelete = useCallback(
    (id: string) => {
      if (Platform.OS === "web") {
        removePracticeEntry(id);
        return;
      }
      Alert.alert("Delete Entry", "Remove this practice entry?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => removePracticeEntry(id) },
      ]);
    },
    [removePracticeEntry]
  );

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const renderItem = ({ item }: { item: PracticeEntry }) => (
    <Pressable
      onLongPress={() => handleDelete(item.id)}
      style={[styles.entryCard, isTabletOrLarger && { flex: 1 }, { backgroundColor: theme.surface, borderColor: theme.borderLight }]}
    >
      <View style={styles.entryHeader}>
        <View style={[styles.styleIndicator, { backgroundColor: getStyleColor(item.style) }]} />
        <Text style={[styles.entryDate, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
          {formatDate(item.date)}
        </Text>
        <Text style={[styles.entryDuration, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
          {item.durationMinutes} min
        </Text>
      </View>
      <Text style={[styles.entryConcept, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
        {item.concept}
      </Text>
      {item.reflection ? (
        <Text style={[styles.entryReflection, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]} numberOfLines={2}>
          {item.reflection}
        </Text>
      ) : null}
      <View style={styles.entryFooter}>
        <View style={styles.bodyStateRow}>
          <Text style={[styles.bodyLabel, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]}>Body</Text>
          {[1, 2, 3, 4, 5].map((v) => (
            <View
              key={v}
              style={[
                styles.bodyDot,
                {
                  backgroundColor: v <= item.bodyState ? Colors.dark.composition : theme.border,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((v) => (
            <Ionicons
              key={v}
              name={v <= item.rating ? "star" : "star-outline"}
              size={14}
              color={theme.accent}
            />
          ))}
        </View>
      </View>
    </Pressable>
  );

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 + webTopInset, paddingHorizontal: contentPadding, maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}>
        <View>
          <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            Practice
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            {totalMinutes} total minutes  |  {weekSessions.length} this week
          </Text>
        </View>
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setShowModal(true);
          }}
          style={({ pressed }) => [
            styles.addButton,
            {
              backgroundColor: theme.accent,
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
          testID="log-practice-button"
        >
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <FlatList
        key={isTabletOrLarger ? "two-col" : "one-col"}
        data={practiceEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={isTabletOrLarger ? 2 : 1}
        columnWrapperStyle={isTabletOrLarger ? { gap: 12 } : undefined}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100, paddingHorizontal: contentPadding, maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={practiceEntries.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="analytics-outline" size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              No practice logged yet
            </Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Log your sessions to track body state, concepts, and reflections over time
            </Text>
          </View>
        }
      />

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                Log Practice
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
            </View>

            <View style={styles.modalScroll}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Style
              </Text>
              <View style={styles.optionsRow}>
                {STYLE_OPTIONS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSelectedStyle(s)}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: selectedStyle === s ? getStyleColor(s) : theme.surface,
                        borderColor: selectedStyle === s ? getStyleColor(s) : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: selectedStyle === s ? "#fff" : theme.text,
                          fontFamily: "DMSans_500Medium",
                        },
                      ]}
                    >
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Duration
              </Text>
              <View style={styles.optionsRow}>
                {DURATION_OPTIONS.map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setSelectedDuration(d)}
                    style={[
                      styles.durationChip,
                      {
                        backgroundColor: selectedDuration === d ? theme.accent : theme.surface,
                        borderColor: selectedDuration === d ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: selectedDuration === d ? "#fff" : theme.text,
                          fontFamily: "DMSans_500Medium",
                        },
                      ]}
                    >
                      {d}m
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Body State (1 = tense, 5 = loose)
              </Text>
              <View style={styles.optionsRow}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => setBodyState(v)}
                    style={[
                      styles.bodyChip,
                      {
                        backgroundColor: bodyState >= v ? Colors.dark.composition : theme.surface,
                        borderColor: bodyState >= v ? Colors.dark.composition : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.bodyChipText,
                        { color: bodyState >= v ? "#fff" : theme.text, fontFamily: "DMSans_600SemiBold" },
                      ]}
                    >
                      {v}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Today's Concept
              </Text>
              <TextInput
                value={concept}
                onChangeText={setConcept}
                placeholder="e.g., Voice-leading through half-step planing"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    color: theme.text,
                    fontFamily: "DMSans_400Regular",
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Reflection
              </Text>
              <TextInput
                value={reflection}
                onChangeText={setReflection}
                placeholder="What felt easier than expected?"
                placeholderTextColor={theme.textTertiary}
                multiline
                numberOfLines={3}
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    color: theme.text,
                    fontFamily: "DMSans_400Regular",
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
                Session Rating
              </Text>
              <View style={styles.ratingSelector}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <Pressable key={v} onPress={() => setRating(v)}>
                    <Ionicons
                      name={v <= rating ? "star" : "star-outline"}
                      size={28}
                      color={theme.accent}
                    />
                  </Pressable>
                ))}
              </View>

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveButton,
                  {
                    backgroundColor: theme.accent,
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
              >
                <Text style={[styles.saveText, { fontFamily: "DMSans_600SemiBold" }]}>
                  Save Session
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: 16,
  },
  title: { fontSize: 28 },
  subtitle: { fontSize: 14, marginTop: 2 },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {},
  entryCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  entryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  styleIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  entryDate: { fontSize: 14, flex: 1 },
  entryDuration: { fontSize: 13 },
  entryConcept: { fontSize: 15, marginBottom: 4 },
  entryReflection: { fontSize: 13, lineHeight: 18, marginBottom: 8 },
  entryFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bodyStateRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  bodyLabel: { fontSize: 11, marginRight: 4 },
  bodyDot: { width: 8, height: 8, borderRadius: 4 },
  ratingRow: { flexDirection: "row", gap: 2 },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: { fontSize: 18 },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingBottom: 12,
  },
  modalTitle: { fontSize: 22 },
  modalScroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  fieldLabel: {
    fontSize: 13,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 16,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  optionText: { fontSize: 13, textTransform: "capitalize" as const },
  durationChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  bodyChip: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  bodyChipText: { fontSize: 16 },
  input: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 14,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  ratingSelector: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  saveButton: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: { fontSize: 16, color: "#fff" },
});
