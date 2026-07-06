"use client";

import { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import {
  Search,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  X,
} from "lucide-react";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  category: string;
}

export default function CommandPalette() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    toggleCommandPalette,
    conversations,
    selectConversation,
    createConversation,
    deleteConversation,
    toggleSettings,
    templates,
  } = useAppStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commands: CommandItem[] = [
    // Conversations
    ...conversations.map((conv) => ({
      id: `conv-${conv.id}`,
      label: conv.title,
      description: `${conv.agent} | ${conv.model}`,
      icon: <MessageSquare size={16} />,
      action: () => {
        selectConversation(conv.id);
        toggleCommandPalette();
      },
      category: "Беседы",
    })),

    // Actions
    {
      id: "new-chat",
      label: "Новая беседа",
      icon: <Plus size={16} />,
      action: async () => {
        const title = `Новая беседа ${new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}`;
        await createConversation(title);
        toggleCommandPalette();
      },
      category: "Действия",
    },
    {
      id: "settings",
      label: "Настройки",
      icon: <Settings size={16} />,
      action: () => {
        toggleSettings();
        toggleCommandPalette();
      },
      category: "Действия",
    },

    // Templates
    ...templates.map((template) => ({
      id: `template-${template.id}`,
      label: `Шаблон: ${template.name}`,
      description: template.description || template.content.slice(0, 50),
      icon: <MessageSquare size={16} />,
      action: () => {
        // TODO: Apply template
        toggleCommandPalette();
      },
      category: "Шаблоны",
    })),

    // Slash commands
    {
      id: "cmd-goal",
      label: "/goal",
      description: "Установить условие остановки",
      icon: <MessageSquare size={16} />,
      action: () => {
        // TODO: Insert command
        toggleCommandPalette();
      },
      category: "Команды",
    },
    {
      id: "cmd-voice",
      label: "/voice",
      description: "Активировать голосовой ввод",
      icon: <MessageSquare size={16} />,
      action: () => {
        toggleCommandPalette();
      },
      category: "Команды",
    },
    {
      id: "cmd-export",
      label: "/export",
      description: "Экспорт беседы",
      icon: <MessageSquare size={16} />,
      action: () => {
        toggleCommandPalette();
      },
      category: "Команды",
    },
  ];

  const filtered = commands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.description?.toLowerCase().includes(query.toLowerCase())
  );

  // Group by category
  const grouped = filtered.reduce(
    (acc, cmd) => {
      if (!acc[cmd.category]) acc[cmd.category] = [];
      acc[cmd.category].push(cmd);
      return acc;
    },
    {} as Record<string, CommandItem[]>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={toggleCommandPalette}
      />

      {/* Palette */}
      <div className="relative w-full max-w-lg bg-card border border-border rounded-lg shadow-lg overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 p-4 border-b border-border">
          <Search size={18} className="text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск команд, бесед, шаблонов..."
            className="flex-1 bg-transparent outline-none"
          />
          <button
            onClick={toggleCommandPalette}
            className="p-1 hover:bg-accent rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="px-4 py-2 text-xs font-medium text-muted-foreground bg-muted/50">
                {category}
              </div>
              {items.map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent transition-colors text-left"
                >
                  <span className="text-muted-foreground">{cmd.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{cmd.label}</div>
                    {cmd.description && (
                      <div className="text-sm text-muted-foreground">
                        {cmd.description}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              Ничего не найдено
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border text-xs text-muted-foreground flex items-center gap-4">
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded">↑↓</kbd> навигация
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded">Enter</kbd> выбрать
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded">Esc</kbd> закрыть
          </span>
        </div>
      </div>
    </div>
  );
}
