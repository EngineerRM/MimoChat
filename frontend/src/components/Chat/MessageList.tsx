"use client";

import { useAppStore } from "@/lib/store";
import MessageBubble from "./MessageBubble";

export default function MessageList() {
  const { messages } = useAppStore();

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Начните беседу</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
    </div>
  );
}
