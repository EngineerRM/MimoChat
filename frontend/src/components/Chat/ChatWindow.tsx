"use client";

import { useAppStore } from "@/lib/store";
import MessageList from "./MessageList";
import InputArea from "./InputArea";
import { PanelLeft, Settings } from "lucide-react";

export default function ChatWindow() {
  const {
    currentConversation,
    sidebarOpen,
    toggleSidebar,
    toggleSettings,
  } = useAppStore();

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center px-4 gap-4">
        {!sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-accent rounded-md transition-colors"
            title="Показать панель (Ctrl+B)"
          >
            <PanelLeft size={18} />
          </button>
        )}
        
        <div className="flex-1">
          {currentConversation ? (
            <div>
              <h2 className="font-medium">{currentConversation.title}</h2>
              <p className="text-xs text-muted-foreground">
                Агент: {currentConversation.agent} | Модель: {currentConversation.model}
              </p>
            </div>
          ) : (
            <h2 className="font-medium text-muted-foreground">MimoChat</h2>
          )}
        </div>

        <button
          onClick={toggleSettings}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title="Настройки"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {currentConversation ? (
          <MessageList />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4">MimoChat</h1>
              <p className="text-muted-foreground mb-8">
                Бесплатный AI-ассистент на базе MiMo
              </p>
              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto text-left">
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-medium mb-2">Ctrl+K</h3>
                  <p className="text-sm text-muted-foreground">Command Palette</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-medium mb-2">Ctrl+B</h3>
                  <p className="text-sm text-muted-foreground">Боковая панель</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      {currentConversation && <InputArea />}
    </div>
  );
}
