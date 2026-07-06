import { Conversation, Message, PromptTemplate, Settings } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}/api${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}

// Conversations
export const conversationsApi = {
  list: () => fetchApi<Conversation[]>("/conversations"),
  
  get: (id: string) => fetchApi<Conversation>(`/conversations/${id}`),
  
  create: (data: { title: string; agent?: string; model?: string }) =>
    fetchApi<Conversation>("/conversations", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  
  delete: (id: string) =>
    fetchApi(`/conversations/${id}`, { method: "DELETE" }),
  
  getMessages: (id: string) =>
    fetchApi<Message[]>(`/conversations/${id}/messages`),
  
  createMessage: (conversationId: string, data: { role: string; content: string }) =>
    fetchApi<Message>(`/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Templates
export const templatesApi = {
  list: () => fetchApi<PromptTemplate[]>("/templates"),
  
  get: (id: string) => fetchApi<PromptTemplate>(`/templates/${id}`),
  
  create: (data: { name: string; description?: string; content: string; category?: string }) =>
    fetchApi<PromptTemplate>("/templates", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  
  update: (id: string, data: { name: string; description?: string; content: string; category?: string }) =>
    fetchApi<PromptTemplate>(`/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  
  delete: (id: string) =>
    fetchApi(`/templates/${id}`, { method: "DELETE" }),
};

// Settings
export const settingsApi = {
  get: () => fetchApi<Settings>("/settings"),
  
  update: (data: Partial<Settings>) =>
    fetchApi<Settings>("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// Chat (streaming)
export async function* streamChat(
  conversationId: string,
  messages: { role: string; content: string }[],
  model: string = "mimo-auto"
): AsyncGenerator<{ content?: string; done?: boolean }> {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      conversation_id: conversationId,
      messages,
      model,
    }),
  });

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No reader");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        try {
          const parsed = JSON.parse(data);
          yield parsed;
        } catch {}
      }
    }
  }
}

// Files
export const filesApi = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    
    const response = await fetch(`${API_BASE}/api/files/upload`, {
      method: "POST",
      body: formData,
    });
    
    return response.json();
  },
  
  get: (id: string) => fetchApi<{ id: string; filename: string; content: string }>(`/files/${id}`),
  
  delete: (id: string) =>
    fetchApi(`/files/${id}`, { method: "DELETE" }),
};
