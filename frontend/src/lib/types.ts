export interface Conversation {
  id: string;
  title: string;
  agent: string;
  model: string;
  created_at: string;
  updated_at: string | null;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string | null;
  content: string;
  category: string;
  created_at: string;
  updated_at: string | null;
}

export interface Settings {
  id: string;
  theme: string;
  language: string;
  username: string | null;
  model: string;
  small_model: string;
  default_agent: string;
  system_prompt: string | null;
  permissions: Record<string, string>;
  providers: Record<string, any>;
  mcp_servers: Record<string, any>;
  shortcuts: Record<string, string>;
  experimental: Record<string, any>;
}

export interface Agent {
  name: string;
  description: string;
  icon: string;
}

export const AGENTS: Agent[] = [
  { name: "build", description: "Основной агент для разработки", icon: "hammer" },
  { name: "plan", description: "Анализ и планирование", icon: "map" },
  { name: "compose", description: "Оркестрация workflow", icon: "git-branch" },
];

export const MODELS = [
  { id: "mimo-auto", name: "MiMo Auto", description: "Стандартная модель" },
  { id: "mimo-v2.5-pro", name: "MiMo v2.5 Pro", description: "Продвинутая модель" },
];

export const SLASH_COMMANDS = [
  { command: "/goal", description: "Установить условие остановки" },
  { command: "/voice", description: "Активировать голосовой ввод" },
  { command: "/dream", description: "Извлечь знания из сессии" },
  { command: "/distill", description: "Упаковать workflow в навыки" },
  { command: "/clear", description: "Очистить контекст" },
  { command: "/export", description: "Экспорт беседы" },
  { command: "/template", description: "Применить шаблон промпта" },
  { command: "/help", description: "Список команд" },
];
