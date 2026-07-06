"use client";

import { useAppStore } from "@/lib/store";
import ConversationList from "./ConversationList";
import { Plus, Settings, PanelLeftClose } from "lucide-react";

export default function Sidebar() {
  const { toggleSettings, toggleSidebar, createConversation } = useAppStore();

  const handleNewChat = async () => {
    const title = `Новая беседа ${new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}`;
    await createConversation(title);
  };

  return (
    <div className="w-64 h-full border-r border-border bg-muted/30 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h1 className="font-semibold text-lg">MimoChat</h1>
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title="Скрыть панель (Ctrl+B)"
        >
          <PanelLeftClose size={18} />
        </button>
      </div>

      {/* New chat button */}
      <div className="p-2">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
        >
          <Plus size={18} />
          <span>Новая беседа</span>
        </button>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto p-2">
        <ConversationList />
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-border">
        <button
          onClick={toggleSettings}
          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent rounded-md transition-colors"
        >
          <Settings size={18} />
          <span>Настройки</span>
        </button>
      </div>
    </div>
  );
}
