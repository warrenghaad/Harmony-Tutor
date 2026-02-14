import { useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
  useColorScheme,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { Conversation } from "@/lib/storage";

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { conversations, createConversation, deleteConversation } = useApp();

  const handleNewChat = useCallback(async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const convo = await createConversation("New Session");
    router.push({ pathname: "/chat/[id]", params: { id: convo.id } });
  }, [createConversation]);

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
            <Text style={[styles.lessonTag, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
              {item.lessonContext.style} - {item.lessonContext.title}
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

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 + webTopInset }]}>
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
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100 },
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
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
  listContent: { paddingHorizontal: 20 },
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
});
