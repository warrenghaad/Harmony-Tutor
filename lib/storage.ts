import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  lessonContext?: {
    style: string;
    title: string;
    rung?: number;
  };
  createdAt: number;
  updatedAt: number;
}

export interface PracticeEntry {
  id: string;
  date: number;
  durationMinutes: number;
  style: string;
  bodyState: number;
  concept: string;
  reflection: string;
  rating: number;
}

export interface LessonProgress {
  lessonId: string;
  style: string;
  rung: number;
  completed: boolean;
  completedAt?: number;
  notes: string;
}

const KEYS = {
  CONVERSATIONS: "maestro_conversations",
  PRACTICE: "maestro_practice",
  PROGRESS: "maestro_progress",
};

let messageCounter = 0;
export function generateId(): string {
  messageCounter++;
  return `${Date.now()}-${messageCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function getConversations(): Promise<Conversation[]> {
  const data = await AsyncStorage.getItem(KEYS.CONVERSATIONS);
  return data ? JSON.parse(data) : [];
}

export async function saveConversations(convos: Conversation[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(convos));
}

export async function createConversation(
  title: string,
  lessonContext?: { style: string; title: string; rung?: number }
): Promise<Conversation> {
  const convos = await getConversations();
  const newConvo: Conversation = {
    id: generateId(),
    title,
    messages: [],
    lessonContext,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  convos.unshift(newConvo);
  await saveConversations(convos);
  return newConvo;
}

export async function updateConversation(
  id: string,
  updates: Partial<Conversation>
): Promise<void> {
  const convos = await getConversations();
  const idx = convos.findIndex((c) => c.id === id);
  if (idx >= 0) {
    convos[idx] = { ...convos[idx], ...updates, updatedAt: Date.now() };
    await saveConversations(convos);
  }
}

export async function deleteConversation(id: string): Promise<void> {
  const convos = await getConversations();
  await saveConversations(convos.filter((c) => c.id !== id));
}

export async function getPracticeEntries(): Promise<PracticeEntry[]> {
  const data = await AsyncStorage.getItem(KEYS.PRACTICE);
  return data ? JSON.parse(data) : [];
}

export async function savePracticeEntry(entry: PracticeEntry): Promise<void> {
  const entries = await getPracticeEntries();
  entries.unshift(entry);
  await AsyncStorage.setItem(KEYS.PRACTICE, JSON.stringify(entries));
}

export async function deletePracticeEntry(id: string): Promise<void> {
  const entries = await getPracticeEntries();
  await AsyncStorage.setItem(
    KEYS.PRACTICE,
    JSON.stringify(entries.filter((e) => e.id !== id))
  );
}

export async function getLessonProgress(): Promise<LessonProgress[]> {
  const data = await AsyncStorage.getItem(KEYS.PROGRESS);
  return data ? JSON.parse(data) : [];
}

export async function saveLessonProgress(progress: LessonProgress): Promise<void> {
  const all = await getLessonProgress();
  const idx = all.findIndex((p) => p.lessonId === progress.lessonId);
  if (idx >= 0) {
    all[idx] = progress;
  } else {
    all.push(progress);
  }
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
}
