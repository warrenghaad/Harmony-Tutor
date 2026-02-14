import { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from "react";
import {
  Conversation,
  PracticeEntry,
  LessonProgress,
  getConversations,
  saveConversations,
  getPracticeEntries,
  getLessonProgress,
  savePracticeEntry as savePracticeEntryStorage,
  deletePracticeEntry as deletePracticeEntryStorage,
  saveLessonProgress as saveLessonProgressStorage,
  generateId,
  ChatMessage,
} from "@/lib/storage";

interface AppContextValue {
  conversations: Conversation[];
  practiceEntries: PracticeEntry[];
  lessonProgress: LessonProgress[];
  isLoading: boolean;
  createConversation: (title: string, lessonContext?: { style: string; title: string; rung?: number }) => Promise<Conversation>;
  updateConversationMessages: (id: string, messages: ChatMessage[]) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  addPracticeEntry: (entry: Omit<PracticeEntry, "id">) => Promise<void>;
  removePracticeEntry: (id: string) => Promise<void>;
  updateLessonProgress: (progress: LessonProgress) => Promise<void>;
  getCompletedCountForRung: (rung: number) => number;
  getTotalPracticeMinutes: () => number;
  getRecentPractice: (days: number) => PracticeEntry[];
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [practiceEntries, setPracticeEntries] = useState<PracticeEntry[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [convos, practice, progress] = await Promise.all([
        getConversations(),
        getPracticeEntries(),
        getLessonProgress(),
      ]);
      setConversations(convos);
      setPracticeEntries(practice);
      setLessonProgress(progress);
    } catch (e) {
      console.error("Failed to load data:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const createConvo = useCallback(async (title: string, lessonContext?: { style: string; title: string; rung?: number }) => {
    const newConvo: Conversation = {
      id: generateId(),
      title,
      messages: [],
      lessonContext,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => {
      const updated = [newConvo, ...prev];
      saveConversations(updated);
      return updated;
    });
    return newConvo;
  }, []);

  const updateConversationMessages = useCallback(async (id: string, messages: ChatMessage[]) => {
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.id === id ? { ...c, messages, updatedAt: Date.now() } : c
      );
      saveConversations(updated);
      return updated;
    });
  }, []);

  const deleteConvo = useCallback(async (id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      saveConversations(updated);
      return updated;
    });
  }, []);

  const addPracticeEntry = useCallback(async (entry: Omit<PracticeEntry, "id">) => {
    const newEntry = { ...entry, id: generateId() } as PracticeEntry;
    setPracticeEntries((prev) => [newEntry, ...prev]);
    await savePracticeEntryStorage(newEntry);
  }, []);

  const removePracticeEntry = useCallback(async (id: string) => {
    setPracticeEntries((prev) => prev.filter((e) => e.id !== id));
    await deletePracticeEntryStorage(id);
  }, []);

  const updateLessonProgress = useCallback(async (progress: LessonProgress) => {
    setLessonProgress((prev) => {
      const idx = prev.findIndex((p) => p.lessonId === progress.lessonId);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = progress;
        return updated;
      }
      return [...prev, progress];
    });
    await saveLessonProgressStorage(progress);
  }, []);

  const getCompletedCountForRung = useCallback((rung: number) => {
    return lessonProgress.filter((p) => p.rung === rung && p.completed).length;
  }, [lessonProgress]);

  const getTotalPracticeMinutes = useCallback(() => {
    return practiceEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
  }, [practiceEntries]);

  const getRecentPractice = useCallback((days: number) => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return practiceEntries.filter((e) => e.date >= cutoff);
  }, [practiceEntries]);

  const value = useMemo(
    () => ({
      conversations,
      practiceEntries,
      lessonProgress,
      isLoading,
      createConversation: createConvo,
      updateConversationMessages,
      deleteConversation: deleteConvo,
      addPracticeEntry,
      removePracticeEntry,
      updateLessonProgress,
      getCompletedCountForRung,
      getTotalPracticeMinutes,
      getRecentPractice,
      refresh: loadAll,
    }),
    [conversations, practiceEntries, lessonProgress, isLoading, createConvo, updateConversationMessages, deleteConvo, addPracticeEntry, removePracticeEntry, updateLessonProgress, getCompletedCountForRung, getTotalPracticeMinutes, getRecentPractice, loadAll]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
