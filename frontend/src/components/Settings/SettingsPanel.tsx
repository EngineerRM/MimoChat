"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { X, Settings, Bot, Shield, Server, Keyboard, FlaskConical, Loader2, Check, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

type SettingsTab = "general" | "providers" | "agents" | "permissions" | "shortcuts" | "experimental";

export default function SettingsPanel() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const { settings, updateSettings, toggleSettings } = useAppStore();

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: "general", label: "Основные", icon: <Settings size={16} /> },
    { id: "providers", label: "Провайдеры", icon: <Server size={16} /> },
    { id: "agents", label: "Агенты", icon: <Bot size={16} /> },
    { id: "permissions", label: "Права", icon: <Shield size={16} /> },
    { id: "shortcuts", label: "Клавиши", icon: <Keyboard size={16} /> },
    { id: "experimental", label: "Эксперимент", icon: <FlaskConical size={16} /> },
  ];

  return (
    <div className="w-96 h-full border-l border-border bg-background flex flex-col">
      <div className="h-14 border-b border-border flex items-center justify-between px-4">
        <h2 className="font-semibold">Настройки</h2>
        <button onClick={toggleSettings} className="p-2 hover:bg-accent rounded-md transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="border-b border-border overflow-x-auto">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-3 text-sm whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "general" && <GeneralTab settings={settings} onUpdate={updateSettings} />}
        {activeTab === "providers" && <ProvidersTab settings={settings} onUpdate={updateSettings} />}
        {activeTab === "agents" && <AgentsTab settings={settings} onUpdate={updateSettings} />}
        {activeTab === "permissions" && <PermissionsTab settings={settings} onUpdate={updateSettings} />}
        {activeTab === "shortcuts" && <ShortcutsTab />}
        {activeTab === "experimental" && <ExperimentalTab settings={settings} onUpdate={updateSettings} />}
      </div>
    </div>
  );
}

function GeneralTab({ settings, onUpdate }: any) {
  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium mb-1.5">Тема</label>
        <select
          value={settings?.theme || "dark"}
          onChange={(e) => onUpdate({ theme: e.target.value })}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        >
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
          <option value="system">Системная</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Язык</label>
        <select
          value={settings?.language || "ru"}
          onChange={(e) => onUpdate({ language: e.target.value })}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        >
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Имя пользователя</label>
        <input
          type="text"
          value={settings?.username || ""}
          onChange={(e) => onUpdate({ username: e.target.value })}
          placeholder="Ваше имя"
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Модель</label>
        <select
          value={settings?.model || "mimo-auto"}
          onChange={(e) => onUpdate({ model: e.target.value })}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        >
          <option value="mimo-auto">MiMo Auto</option>
          <option value="gpt-4o">GPT-4o</option>
          <option value="gpt-4o-mini">GPT-4o Mini</option>
          <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
          <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Системный промпт</label>
        <textarea
          value={settings?.system_prompt || ""}
          onChange={(e) => onUpdate({ system_prompt: e.target.value })}
          placeholder="Определите поведение AI..."
          rows={3}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm resize-none"
        />
      </div>
    </div>
  );
}

function ProvidersTab({ settings, onUpdate }: any) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const providers = settings?.providers || {};
  const activeProvider = Object.keys(providers).find((k) => providers[k]?.active) || "mimo";
  const currentProvider = providers[activeProvider] || {};

  const [baseUrl, setBaseUrl] = useState(currentProvider.base_url || "");
  const [apiKey, setApiKey] = useState(currentProvider.api_key || "");
  const [modelName, setModelName] = useState(settings?.model || "mimo-auto");

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const resp = await fetch("/api/settings/test-provider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base_url: baseUrl, api_key: apiKey, model: modelName }),
      });
      const data = await resp.json();
      setTestResult({ ok: data.status === "ok", msg: data.response || data.message });
      if (data.status === "ok") toast.success("Подключение работает!");
    } catch (e: any) {
      setTestResult({ ok: false, msg: e.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    const newProviders = {
      ...providers,
      [activeProvider]: { base_url: baseUrl, api_key: apiKey, active: true },
    };
    await onUpdate({ providers: newProviders, model: modelName });
    toast.success("Провайдер сохранён");
  };

  return (
    <div className="space-y-5">
      <div className="p-3 bg-muted rounded-lg text-sm">
        Настройте подключение к API. Поддерживаются все OpenAI-совместимые провайдеры.
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Провайдер</label>
        <select
          value={activeProvider}
          onChange={(e) => {
            const p = providers[e.target.value] || {};
            setBaseUrl(p.base_url || "");
            setApiKey(p.api_key || "");
          }}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        >
          <option value="mimo">MiMo (бесплатный)</option>
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (через OpenAI совместимость)</option>
          <option value="openrouter">OpenRouter</option>
          <option value="custom">Пользовательский</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Base URL</label>
        <input
          type="text"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder={
            activeProvider === "openai"
              ? "https://api.openai.com"
              : activeProvider === "openrouter"
              ? "https://openrouter.ai/api"
              : "https://api.xiaomimimo.com/api/free-ai"
          }
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">API Key</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={activeProvider === "mimo" ? "Не нужен (бесплатный)" : "sk-..."}
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Модель</label>
        <input
          type="text"
          value={modelName}
          onChange={(e) => setModelName(e.target.value)}
          placeholder="mimo-auto"
          className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleTest}
          disabled={testing || !baseUrl}
          className="flex items-center gap-2 px-4 py-2 bg-muted border border-border rounded-md text-sm hover:bg-accent transition-colors disabled:opacity-50"
        >
          {testing ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Тест
        </button>
        <button
          onClick={handleSave}
          className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
        >
          Сохранить
        </button>
      </div>

      {testResult && (
        <div className={`p-3 rounded-lg text-sm ${testResult.ok ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
          <div className="flex items-center gap-2">
            {testResult.ok ? <Check size={14} /> : <AlertCircle size={14} />}
            {testResult.msg}
          </div>
        </div>
      )}

      <div className="border-t border-border pt-4 mt-4">
        <h3 className="text-sm font-medium mb-2">Примеры провайдеров</h3>
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="p-2 bg-muted rounded">
            <strong>OpenAI:</strong> https://api.openai.com
          </div>
          <div className="p-2 bg-muted rounded">
            <strong>OpenRouter:</strong> https://openrouter.ai/api
          </div>
          <div className="p-2 bg-muted rounded">
            <strong>Together.ai:</strong> https://api.together.xyz
          </div>
          <div className="p-2 bg-muted rounded">
            <strong>Любой совместимый:</strong> ваш URL
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentsTab({ settings, onUpdate }: any) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Выберите агента по умолчанию.</p>
      <select
        value={settings?.default_agent || "build"}
        onChange={(e) => onUpdate({ default_agent: e.target.value })}
        className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
      >
        <option value="build">Build - Разработка</option>
        <option value="plan">Plan - Планирование</option>
        <option value="compose">Compose - Оркестрация</option>
      </select>
    </div>
  );
}

function PermissionsTab({ settings, onUpdate }: any) {
  const permissions = settings?.permissions || {};
  const items = [
    { key: "read", label: "Чтение файлов" },
    { key: "edit", label: "Редактирование" },
    { key: "bash", label: "Команды" },
    { key: "webfetch", label: "Загрузка URL" },
    { key: "websearch", label: "Веб-поиск" },
    { key: "skill", label: "Навыки" },
  ];
  return (
    <div className="space-y-3">
      {items.map((perm) => (
        <div key={perm.key} className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <span className="text-sm">{perm.label}</span>
          <select
            value={permissions[perm.key] || "ask"}
            onChange={(e) => onUpdate({ permissions: { ...permissions, [perm.key]: e.target.value } })}
            className="bg-background border border-border rounded-md px-2 py-1 text-sm"
          >
            <option value="allow">Разрешить</option>
            <option value="ask">Спрашивать</option>
            <option value="deny">Запретить</option>
          </select>
        </div>
      ))}
    </div>
  );
}

function ShortcutsTab() {
  const items = [
    { keys: "Ctrl+K", action: "Command Palette" },
    { keys: "Ctrl+B", action: "Боковая панель" },
    { keys: "Enter", action: "Отправить" },
    { keys: "Shift+Enter", action: "Новая строка" },
  ];
  return (
    <div className="space-y-3">
      {items.map((s) => (
        <div key={s.keys} className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <span className="text-sm">{s.action}</span>
          <kbd className="px-2 py-1 bg-background border border-border rounded text-sm">{s.keys}</kbd>
        </div>
      ))}
    </div>
  );
}

function ExperimentalTab({ settings, onUpdate }: any) {
  const exp = settings?.experimental || {};
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
        <div>
          <div className="text-sm font-medium">Max Mode</div>
          <div className="text-xs text-muted-foreground">Параллельное рассуждение</div>
        </div>
        <input
          type="checkbox"
          checked={exp.maxMode || false}
          onChange={(e) => onUpdate({ experimental: { ...exp, maxMode: e.target.checked } })}
          className="w-4 h-4"
        />
      </div>
      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
        <div>
          <div className="text-sm font-medium">Batch Tool</div>
          <div className="text-xs text-muted-foreground">Пакетные операции</div>
        </div>
        <input
          type="checkbox"
          checked={exp.batchTool || false}
          onChange={(e) => onUpdate({ experimental: { ...exp, batchTool: e.target.checked } })}
          className="w-4 h-4"
        />
      </div>
    </div>
  );
}
