"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { streamChat } from "@/lib/api";
import { Message } from "@/lib/types";
import { Send, Paperclip, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function InputArea() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { currentConversation, settings, addMessage, messages } = useAppStore();

  const handleSubmit = async () => {
    if (!input.trim() || !currentConversation || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      created_at: new Date().toISOString(),
    };

    addMessage(userMessage);
    setInput("");
    setIsLoading(true);

    try {
      const allMessages = [
        ...(settings?.system_prompt
          ? [{ role: "system", content: settings.system_prompt }]
          : []),
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: input.trim() },
      ];

      let assistantContent = "";
      let hasError = false;
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
        created_at: new Date().toISOString(),
      };
      addMessage(assistantMessage);

      for await (const chunk of streamChat(
        currentConversation.id,
        allMessages,
        settings?.model || "mimo-auto"
      )) {
        if (chunk.error) {
          hasError = true;
          assistantContent = `Ошибка: ${chunk.error}`;
          useAppStore.setState((state) => ({
            messages: state.messages.map((m) =>
              m.id === assistantMessage.id
                ? { ...m, content: assistantContent }
                : m
            ),
          }));
          toast.error(chunk.error);
          break;
        }
        if (chunk.content) {
          assistantContent += chunk.content;
          useAppStore.setState((state) => ({
            messages: state.messages.map((m) =>
              m.id === assistantMessage.id
                ? { ...m, content: assistantContent }
                : m
            ),
          }));
        }
        if (chunk.done) break;
      }

      if (!assistantContent && !hasError) {
        useAppStore.setState((state) => ({
          messages: state.messages.filter((m) => m.id !== assistantMessage.id),
        }));
      }
    } catch (error: any) {
      toast.error(error?.message || "Ошибка при отправке сообщения");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  }, [input]);

  return (
    <div className="border-t border-border p-4">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-end gap-2 bg-muted rounded-lg p-2">
          <button
            className="p-2 hover:bg-accent rounded-md transition-colors"
            title="Прикрепить файл"
          >
            <Paperclip size={18} />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Введите сообщение... (Enter - отправить, Shift+Enter - новая строка)"
            className="flex-1 bg-transparent resize-none outline-none min-h-[24px] max-h-[200px] p-2"
            rows={1}
            disabled={isLoading}
          />

          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>

        <p className="text-xs text-muted-foreground mt-2 text-center">
          Нажмите / для списка команд | Ctrl+K для Command Palette
        </p>
      </div>
    </div>
  );
}
