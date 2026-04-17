import { useState, useRef, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Pressable,
  Platform,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { ChatMessage, generateId } from "@/lib/storage";
import { streamChat } from "@/lib/chat-stream";
import { useResponsive } from "@/hooks/useResponsive";

export default function ChatDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { contentMaxWidth, contentPadding, isTabletOrLarger } = useResponsive();
  const { conversations, updateConversationMessages } = useApp();
  const conversation = conversations.find((c) => c.id === id);

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const flatListRef = useRef<FlatList>(null);

  const [hasAutoGreeted, setHasAutoGreeted] = useState(false);

  useEffect(() => {
    if (conversation) {
      setLocalMessages(conversation.messages);
    }
  }, [conversation?.messages.length]);

  useEffect(() => {
    if (
      conversation &&
      conversation.lessonContext &&
      conversation.messages.length === 0 &&
      !hasAutoGreeted &&
      !isSending
    ) {
      setHasAutoGreeted(true);
      generateGreeting();
    }
  }, [conversation?.id, conversation?.lessonContext, conversation?.messages.length, hasAutoGreeted, isSending]);

  const generateGreeting = useCallback(async () => {
    if (!conversation?.lessonContext || !id) return;
    setIsSending(true);
    setStreamingContent("");

    const ctx = conversation.lessonContext;
    const greetingPrompt = `The student just opened a new session focused on: ${ctx.title}. ${ctx.rung ? `They are working on Rung ${ctx.rung} of the Learning Ladder.` : ""} ${ctx.style !== "cross-style" ? `Style focus: ${ctx.style}.` : ""} Greet them warmly and briefly (2-3 sentences). Acknowledge their focus area and suggest one thing to explore today. Be encouraging and specific to their context. Do not repeat back the rung description verbatim.`;

    try {
      const apiMessages = [{ role: "user" as const, content: greetingPrompt }];
      let accumulated = "";
      await streamChat(
        apiMessages,
        (chunk) => {
          accumulated += chunk;
          setStreamingContent(accumulated);
        },
        { style: ctx.style, title: ctx.title }
      );

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: accumulated,
        timestamp: Date.now(),
      };
      setLocalMessages([assistantMessage]);
      await updateConversationMessages(id, [assistantMessage]);
    } catch (error) {
      console.error("Greeting error:", error);
    } finally {
      setIsSending(false);
      setStreamingContent("");
    }
  }, [conversation?.lessonContext, id, updateConversationMessages]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending || !id) return;

    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    const currentMessages = [...localMessages, userMessage];
    setLocalMessages(currentMessages);
    setInput("");
    setIsSending(true);
    setStreamingContent("");

    try {
      const apiMessages = currentMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let accumulated = "";
      await streamChat(
        apiMessages,
        (chunk) => {
          accumulated += chunk;
          setStreamingContent(accumulated);
        },
        conversation?.lessonContext
          ? {
              style: conversation.lessonContext.style,
              title: conversation.lessonContext.title,
            }
          : undefined
      );

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: accumulated,
        timestamp: Date.now(),
      };

      const finalMessages = [...currentMessages, assistantMessage];
      setLocalMessages(finalMessages);
      await updateConversationMessages(id, finalMessages);
    } catch (error) {
      console.error("Chat stream error:", error);
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "Something went wrong. Please try again.",
        timestamp: Date.now(),
      };
      const finalMessages = [...currentMessages, errorMessage];
      setLocalMessages(finalMessages);
      await updateConversationMessages(id, finalMessages);
    } finally {
      setIsSending(false);
      setStreamingContent("");
    }
  }, [input, isSending, id, localMessages, conversation?.lessonContext, updateConversationMessages]);

  const displayMessages = [...localMessages];
  if (isSending && streamingContent) {
    displayMessages.push({
      id: "streaming",
      role: "assistant",
      content: streamingContent,
      timestamp: Date.now(),
    });
  }

  const inverted = [...displayMessages].reverse();

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === "user";
    const isStreaming = item.id === "streaming";

    return (
      <View
        style={[
          styles.messageBubble,
          isUser
            ? [styles.userBubble, { backgroundColor: theme.accent }]
            : [styles.assistantBubble, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight, borderWidth: 1 }],
        ]}
      >
        <Text
          style={[
            styles.messageText,
            {
              color: isUser ? "#fff" : theme.text,
              fontFamily: "DMSans_400Regular",
            },
          ]}
          selectable
        >
          {item.content}
        </Text>
        {isStreaming && (
          <View style={styles.typingDots}>
            <ActivityIndicator size="small" color={theme.accent} />
          </View>
        )}
      </View>
    );
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  if (!conversation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset }]}>
          <Pressable onPress={() => router.back()} style={styles.backButton} testID="chat-back-button">
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
        </View>
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            Conversation not found
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset, borderBottomColor: theme.borderLight }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} testID="chat-back-button">
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]} numberOfLines={1}>
            {conversation.title}
          </Text>
          {conversation.lessonContext && (
            <Text style={[styles.headerSubtitle, { color: theme.accent, fontFamily: "DMSans_400Regular" }]} numberOfLines={1}>
              {conversation.lessonContext.style} - Rung {conversation.lessonContext.rung || "5"}
            </Text>
          )}
        </View>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={inverted}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          inverted
          contentContainerStyle={[styles.messagesList, { maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: contentPadding }]}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            isSending && !streamingContent ? (
              <View style={[styles.typingIndicator, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
                <ActivityIndicator size="small" color={theme.accent} />
                <Text style={[styles.typingText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                  Maestro is thinking...
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.welcomeContainer}>
              <View style={[styles.welcomeIcon, { backgroundColor: theme.accentDim }]}>
                <Ionicons name="musical-notes" size={32} color={theme.accent} />
              </View>
              <Text style={[styles.welcomeTitle, { color: theme.text, fontFamily: "DMSans_600SemiBold" }]}>
                Maestro
              </Text>
              <Text style={[styles.welcomeText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Your AI music companion. Ask about harmony, warm-ups, composition, or anything on the Learning Ladder.
              </Text>
              {conversation.lessonContext && (
                <View style={[styles.contextBadge, { backgroundColor: theme.accentDim }]}>
                  <Text style={[styles.contextText, { color: theme.accent, fontFamily: "DMSans_500Medium" }]}>
                    Lesson: {conversation.lessonContext.title}
                  </Text>
                </View>
              )}
            </View>
          }
        />

        <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.borderLight, paddingBottom: Math.max(insets.bottom, webBottomInset) + 8 }]}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: contentPadding - 12 }}>
          <TextInput
            style={[styles.textInput, { backgroundColor: theme.surfaceElevated, color: theme.text, borderColor: theme.borderLight, fontFamily: "DMSans_400Regular" }]}
            placeholder="Ask Maestro..."
            placeholderTextColor={theme.textTertiary}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={2000}
            editable={!isSending}
            testID="chat-input"
          />
          <Pressable
            onPress={handleSend}
            disabled={!input.trim() || isSending}
            style={({ pressed }) => [
              styles.sendButton,
              {
                backgroundColor: input.trim() && !isSending ? theme.accent : theme.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            testID="chat-send-button"
          >
            <Ionicons name="arrow-up" size={20} color="#fff" />
          </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  keyboardView: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  messageBubble: {
    maxWidth: "85%",
    padding: 14,
    borderRadius: 18,
  },
  userBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  typingDots: {
    marginTop: 6,
  },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    gap: 8,
  },
  typingText: {
    fontSize: 13,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
  },
  welcomeContainer: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 32,
    gap: 12,
    transform: [{ scaleY: -1 }],
  },
  welcomeIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeTitle: {
    fontSize: 22,
  },
  welcomeText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  contextBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 4,
  },
  contextText: {
    fontSize: 13,
  },
});
