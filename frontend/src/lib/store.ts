import { create } from "zustand";
import { Conversation, Message, PromptTemplate, Settings } from "./types";
import { conversationsApi, settingsApi, templatesApi } from "./api";

interface AppState {
  // Conversations
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  
  // Settings
  settings: Settings | null;
  
  // Templates
  templates: PromptTemplate[];
  
  // UI
  sidebarOpen: boolean;
  settingsOpen: boolean;
  commandPaletteOpen: boolean;
  
  // Actions
  loadConversations: () => Promise<void>;
  selectConversation: (id: string) => Promise<void>;
  createConversation: (title: string) => Promise<Conversation>;
  deleteConversation: (id: string) => Promise<void>;
  
  addMessage: (message: Message) => void;
  
  loadSettings: () => Promise<void>;
  updateSettings: (data: Partial<Settings>) => Promise<void>;
  
  loadTemplates: () => Promise<void>;
  
  toggleSidebar: () => void;
  toggleSettings: () => void;
  toggleCommandPalette: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  conversations: [],
  currentConversation: null,
  messages: [],
  settings: null,
  templates: [],
  sidebarOpen: true,
  settingsOpen: false,
  commandPaletteOpen: false,

  // Conversations
  loadConversations: async () => {
    try {
      const conversations = await conversationsApi.list();
      set({ conversations });
    } catch (error) {
      console.error("Failed to load conversations:", error);
    }
  },

  selectConversation: async (id: string) => {
    try {
      const conversation = await conversationsApi.get(id);
      const messages = await conversationsApi.getMessages(id);
      set({ currentConversation: conversation, messages });
    } catch (error) {
      console.error("Failed to select conversation:", error);
    }
  },

  createConversation: async (title: string) => {
    try {
      const settings = get().settings;
      const conversation = await conversationsApi.create({
        title,
        agent: settings?.default_agent || "build",
        model: settings?.model || "mimo-auto",
      });
      set((state) => ({
        conversations: [conversation, ...state.conversations],
        currentConversation: conversation,
        messages: [],
      }));
      return conversation;
    } catch (error) {
      console.error("Failed to create conversation:", error);
      throw error;
    }
  },

  deleteConversation: async (id: string) => {
    try {
      await conversationsApi.delete(id);
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        currentConversation:
          state.currentConversation?.id === id ? null : state.currentConversation,
        messages: state.currentConversation?.id === id ? [] : state.messages,
      }));
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    }
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  // Settings
  loadSettings: async () => {
    try {
      const settings = await settingsApi.get();
      set({ settings });
      
      // Apply theme
      if (settings.theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  },

  updateSettings: async (data: Partial<Settings>) => {
    try {
      const settings = await settingsApi.update(data);
      set({ settings });
      
      // Apply theme
      if (settings.theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch (error) {
      console.error("Failed to update settings:", error);
    }
  },

  // Templates
  loadTemplates: async () => {
    try {
      const templates = await templatesApi.list();
      set({ templates });
    } catch (error) {
      console.error("Failed to load templates:", error);
    }
  },

  // UI
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
}));
