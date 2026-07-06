"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar/Sidebar";
import ChatWindow from "@/components/Chat/ChatWindow";
import SettingsPanel from "@/components/Settings/SettingsPanel";
import CommandPalette from "@/components/Chat/CommandPalette";

export default function Home() {
  const {
    loadConversations,
    loadSettings,
    loadTemplates,
    sidebarOpen,
    settingsOpen,
    commandPaletteOpen,
  } = useAppStore();

  useEffect(() => {
    loadConversations();
    loadSettings();
    loadTemplates();
  }, [loadConversations, loadSettings, loadTemplates]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K or Cmd+K for command palette
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        useAppStore.getState().toggleCommandPalette();
      }
      
      // Ctrl+B or Cmd+B for sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        useAppStore.getState().toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      {sidebarOpen && <Sidebar />}
      
      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <ChatWindow />
      </div>
      
      {/* Settings panel */}
      {settingsOpen && <SettingsPanel />}
      
      {/* Command palette */}
      {commandPaletteOpen && <CommandPalette />}
    </div>
  );
}
