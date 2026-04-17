import { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
  useColorScheme,
  Alert,
  Modal,
  ScrollView,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { Conversation } from "@/lib/storage";
import { LADDER_DATA, getStyleColor } from "@/lib/lessons";
import { useResponsive } from "@/hooks/useResponsive";

const STYLE_OPTIONS = [
  { key: "classical", label: "Classical", icon: "musical-notes" as const },
  { key: "jazz", label: "Jazz", icon: "color-palette" as const },
  { key: "pop", label: "Pop", icon: "heart" as const },
  { key: "composition", label: "Composition", icon: "create" as const },
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { conversations, createConversation, deleteConversation } = useApp();
  const { contentMaxWidth, contentPadding, isTabletOrLarger } = useResponsive();
  const [showContextPicker, setShowContextPicker] = useState(false);
  const [selectedRung, setSelectedRung] = useState<number | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [customTopic, setCustomTopic] = useState("");

  const resetPicker = useCallback(() => {
    setSelectedRung(null);
    setSelectedStyle(null);
    setCustomTopic("");
  }, []);

  const handleNewChat = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    resetPicker();
    setShowContextPicker(true);
  }, [resetPicker]);

  const handleQuickChat = useCallback(async () => {
    setShowContextPicker(false);
    const convo = await createConversation("New Session");
    router.push({ pathname: "/chat/[id]", params: { id: convo.id } });
  }, [createConversation]);

  const handleStartWithContext = useCallback(async () => {
    setShowContextPicker(false);

    const rungData = selectedRung ? LADDER_DATA.find((r) => r.rung === selectedRung) : null;
    const styleName = selectedStyle || "cross-style";
    const topic = customTopic.trim();

    let title = "New Session";
    const contextParts: string[] = [];

    if (rungData) {
      title = `Rung ${rungData.rung}: ${rungData.title}`;
      contextParts.push(`Rung ${rungData.rung} (${rungData.title}): ${rungData.mindset}`);
    }
    if (selectedStyle) {
      if (!rungData) title = selectedStyle.charAt(0).toUpperCase() + selectedStyle.slice(1) + " Focus";
      contextParts.push(`Style focus: ${selectedStyle}`);
    }
    if (topic) {
      if (!rungData && !selectedStyle) title = topic.length > 30 ? topic.substring(0, 30) + "..." : topic;
      contextParts.push(`Topic: ${topic}`);
    }

    const lessonContext = (selectedRung || selectedStyle || topic)
      ? {
          style: styleName,
          title: contextParts.join(" | "),
          rung: selectedRung || undefined,
        }
      : undefined;

    const convo = await createConversation(title, lessonContext);
    router.push({ pathname: "/chat/[id]", params: { id: convo.id } });
  }, [selectedRung, selectedStyle, customTopic, createConversation]);

  const handleOpenChat = useCallback((id: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/chat/[id]", params: { id } });
  }, []);

  const handleDeleteChat = useCallback(
    (id: string) => {
      if (Platform.OS === "web") {
        deleteConversation(id);
        return;
      }
      Alert.alert("Delete Conversation", "This will remove this conversation permanently.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteConversation(id),
        },
      ]);
    },
    [deleteConversation]
  );

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const renderItem = ({ item }: { item: Conversation }) => {
    const lastMsg = item.messages[item.messages.length - 1];
    const preview = lastMsg?.content?.substring(0, 80) || "Start a new conversation with Maestro";

    return (
      <Pressable
        onPress={() => handleOpenChat(item.id)}
        onLongPress={() => handleDeleteChat(item.id)}
        style={({ pressed }) => [
          styles.chatCard,
          isTabletOrLarger && { flex: 1 },
          {
            backgroundColor: theme.surface,
            borderColor: theme.borderLight,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={[styles.chatAvatar, { backgroundColor: theme.accentDim }]}>
          <Ionicons
            name={item.lessonContext ? "musical-notes" : "chatbubble"}
            size={18}
            color={theme.accent}
          />
        </View>
        <View style={styles.chatInfo}>
          <View style={styles.chatTitleRow}>
            <Text
              style={[styles.chatTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text style={[styles.chatTime, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]}>
              {formatTime(item.updatedAt)}
            </Text>
          </View>
          {item.lessonContext && (
            <Text style={[styles.lessonTag, { color: theme.accent, fontFamily: "DMSans_500Medium" }]} numberOfLines={1}>
              {item.lessonContext.style !== "cross-style" ? item.lessonContext.style + " - " : ""}{item.lessonContext.title}
            </Text>
          )}
          <Text
            style={[styles.chatPreview, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}
            numberOfLines={2}
          >
            {preview}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
      </Pressable>
    );
  };

  const hasContext = !!(selectedRung || selectedStyle || customTopic.trim());
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 + webTopInset, paddingHorizontal: contentPadding, maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}>
        <View>
          <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            Tutor
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            Your AI music companion
          </Text>
        </View>
        <Pressable
          onPress={handleNewChat}
          style={({ pressed }) => [
            styles.newButton,
            {
              backgroundColor: theme.accent,
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
          testID="new-conversation-button"
        >
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <FlatList
        key={isTabletOrLarger ? "two-col" : "one-col"}
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={isTabletOrLarger ? 2 : 1}
        columnWrapperStyle={isTabletOrLarger ? { gap: 12 } : undefined}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100, paddingHorizontal: contentPadding, maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={conversations.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              Start a session with Maestro to explore harmony, practice warm-ups, or dive into composition
            </Text>
          </View>
        }
      />

      <Modal
        visible={showContextPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowContextPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface, paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.modalHandle}>
              <View style={[styles.handleBar, { backgroundColor: theme.border }]} />
            </View>

            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                New Session
              </Text>
              <Text style={[styles.modalSubtitle, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Give Maestro context so the conversation is tailored to what you're working on
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.sectionLabel, { color: theme.textTertiary, fontFamily: "DMSans_500Medium" }]}>
                LEARNING LADDER RUNG
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rungScroll} contentContainerStyle={styles.rungScrollContent}>
                {LADDER_DATA.map((r) => {
                  const isSelected = selectedRung === r.rung;
                  return (
                    <Pressable
                      key={r.rung}
                      onPress={() => {
                        if (Platform.OS !== "web") Haptics.selectionAsync();
                        setSelectedRung(isSelected ? null : r.rung);
                      }}
                      style={[
                        styles.rungChip,
                        {
                          backgroundColor: isSelected ? theme.accent : theme.surfaceElevated,
                          borderColor: isSelected ? theme.accent : theme.borderLight,
                        },
                      ]}
                    >
                      <Text style={[styles.rungChipNum, { color: isSelected ? "#fff" : theme.accent, fontFamily: "DMSans_700Bold" }]}>
                        {r.rung}
                      </Text>
                      <Text style={[styles.rungChipTitle, { color: isSelected ? "#fff" : theme.text, fontFamily: "DMSans_500Medium" }]} numberOfLines={1}>
                        {r.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {selectedRung && (
                <View style={[styles.rungPreview, { backgroundColor: theme.accentDim }]}>
                  <Text style={[styles.rungPreviewMindset, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
                    "{LADDER_DATA.find((r) => r.rung === selectedRung)?.mindset}"
                  </Text>
                </View>
              )}

              <Text style={[styles.sectionLabel, { color: theme.textTertiary, fontFamily: "DMSans_500Medium", marginTop: 20 }]}>
                STYLE FOCUS
              </Text>
              <View style={styles.styleGrid}>
                {STYLE_OPTIONS.map((s) => {
                  const isSelected = selectedStyle === s.key;
                  const color = getStyleColor(s.key);
                  return (
                    <Pressable
                      key={s.key}
                      onPress={() => {
                        if (Platform.OS !== "web") Haptics.selectionAsync();
                        setSelectedStyle(isSelected ? null : s.key);
                      }}
                      style={[
                        styles.styleChip,
                        {
                          backgroundColor: isSelected ? color : theme.surfaceElevated,
                          borderColor: isSelected ? color : theme.borderLight,
                        },
                      ]}
                    >
                      <Ionicons name={s.icon} size={16} color={isSelected ? "#fff" : color} />
                      <Text style={[styles.styleChipText, { color: isSelected ? "#fff" : theme.text, fontFamily: "DMSans_500Medium" }]}>
                        {s.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textTertiary, fontFamily: "DMSans_500Medium", marginTop: 20 }]}>
                TOPIC OR QUESTION (OPTIONAL)
              </Text>
              <TextInput
                style={[styles.topicInput, { backgroundColor: theme.surfaceElevated, color: theme.text, borderColor: theme.borderLight, fontFamily: "DMSans_400Regular" }]}
                placeholder="e.g., chromatic planing, The Grid, warm-up ideas..."
                placeholderTextColor={theme.textTertiary}
                value={customTopic}
                onChangeText={setCustomTopic}
                multiline
                maxLength={200}
                testID="context-topic-input"
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                onPress={handleQuickChat}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderLight,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
                testID="quick-chat-button"
              >
                <Text style={[styles.secondaryButtonText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
                  Skip, just chat
                </Text>
              </Pressable>
              <Pressable
                onPress={handleStartWithContext}
                style={({ pressed }) => [
                  styles.primaryButton,
                  {
                    backgroundColor: hasContext ? theme.accent : theme.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
                disabled={!hasContext}
                testID="start-with-context-button"
              >
                <Ionicons name="arrow-forward" size={18} color="#fff" />
                <Text style={[styles.primaryButtonText, { fontFamily: "DMSans_600SemiBold" }]}>
                  Start with context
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
  newButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {},
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  chatAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  chatInfo: { flex: 1 },
  chatTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  chatTitle: { fontSize: 15, flex: 1, marginRight: 8 },
  chatTime: { fontSize: 12 },
  lessonTag: { fontSize: 11, marginBottom: 2 },
  chatPreview: { fontSize: 13, lineHeight: 18 },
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
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    maxHeight: "85%",
  },
  modalHandle: {
    alignItems: "center",
    paddingVertical: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  modalHeader: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 10,
  },
  rungScroll: {
    marginBottom: 10,
    marginHorizontal: -20,
  },
  rungScrollContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  rungChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  rungChipNum: {
    fontSize: 16,
  },
  rungChipTitle: {
    fontSize: 13,
  },
  rungPreview: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  rungPreviewMindset: {
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
  },
  styleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  styleChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  styleChipText: {
    fontSize: 14,
  },
  topicInput: {
    minHeight: 50,
    maxHeight: 100,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 14,
  },
  primaryButton: {
    flex: 1.3,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  primaryButtonText: {
    fontSize: 14,
    color: "#fff",
  },
});
