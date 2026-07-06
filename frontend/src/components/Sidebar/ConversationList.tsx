"use client";

import { useAppStore } from "@/lib/store";
import { MessageSquare, Trash2 } from "lucide-react";

export default function ConversationList() {
  const {
    conversations,
    currentConversation,
    selectConversation,
    deleteConversation,
  } = useAppStore();

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Удалить беседу?")) {
      await deleteConversation(id);
    }
  };

  if (conversations.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm">Нет бесед</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          onClick={() => selectConversation(conversation.id)}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-md transition-colors group ${
            currentConversation?.id === conversation.id
              ? "bg-accent text-accent-foreground"
              : "hover:bg-accent/50"
          }`}
        >
          <MessageSquare size={16} className="shrink-0" />
          <span className="flex-1 text-left truncate text-sm">
            {conversation.title}
          </span>
          <button
            onClick={(e) => handleDelete(e, conversation.id)}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded transition-opacity"
            title="Удалить"
          >
            <Trash2 size={14} />
          </button>
        </button>
      ))}
    </div>
  );
}
