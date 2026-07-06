# MimoChat

Бесплатный веб-интерфейс для MiMo Auto с дизайном, аналогичным Claude. Подключается к MiMo через локальный CLI (`mimo run`) — тот же движок, что работает в терминале.

![MimoChat](https://img.shields.io/badge/MiMo-Auto-blue) ![Python](https://img.shields.io/badge/Python-3.11+-green) ![Next.js](https://img.shields.io/badge/Next.js-14-black) ![License](https://img.shields.io/badge/License-MIT-yellow)

## Скриншот

Тёмная тема с боковой панелью бесед, streaming-ответами и панелью настроек.

## Возможности

- **Чат с streaming** — ответы от MiMo приходят по мере генерации
- **Через MiMoCode CLI** — использует тот же `mimo run`, что и терминальный интерфейс
- **История бесед** — боковая панель с сохранением всех разговоров
- **Command Palette** — `Ctrl+K` для быстрого доступа ко всем функциям
- **Настройки** — тема, модель, системный промпт, права доступа
- **Шаблоны промптов** — создание и применение готовых шаблонов
- **Загрузка файлов** — drag & drop для передачи контекста AI
- **Экспорт чатов** — копирование в Markdown

## Архитектура

```
┌─────────────────┐     ┌─────────────────┐     ┌──────────────┐
│   Frontend      │────▶│   Backend       │────▶│  mimo.exe    │
│   Next.js       │     │   FastAPI       │     │  CLI (run)   │
│   :3000         │     │   :8000         │     │              │
└─────────────────┘     └─────────────────┘     └──────┬───────┘
                                                        │
                                                        ▼
                                                ┌──────────────┐
                                                │  MiMo API    │
                                                │  (Xiaomi)    │
                                                └──────────────┘
```

**Как работает:**
1. Пользователь отправляет сообщение через веб-интерфейс
2. Backend вызывает `mimo run --format json` как subprocess
3. MiMo CLI выполняет запрос к API Xiaomi и возвращает ответ
4. Backend стримит ответ обратно во фронтенд через SSE

## Быстрый старт

### Предварительные требования

- **Node.js** 18+ ([скачать](https://nodejs.org/))
- **Python** 3.11+ ([скачать](https://python.org/))
- **MiMoCode CLI** — уже установлен (`npm i -g @mimo-ai/cli`)

### Установка

```bash
# Клонировать проект
git clone https://github.com/EngineerRM/MimoChat.git
cd MimoChat
```

### Запуск Backend

```bash
cd backend

# Установить зависимости
pip install -r requirements.txt

# Запустить сервер
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Запуск Frontend

```bash
cd frontend

# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev
```

### Проверка

Откройте **http://localhost:3000** в браузере.

## Структура проекта

```
MimoChat/
├── frontend/                    # Next.js + React + TypeScript
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx       # Root layout
│   │   │   ├── page.tsx         # Главная страница (чат)
│   │   │   └── globals.css      # Стили + темы
│   │   ├── components/
│   │   │   ├── Chat/
│   │   │   │   ├── ChatWindow.tsx      # Основное окно чата
│   │   │   │   ├── MessageList.tsx     # Список сообщений
│   │   │   │   ├── MessageBubble.tsx   # Пузырь сообщения (Markdown)
│   │   │   │   ├── InputArea.tsx       # Поле ввода
│   │   │   │   └── CommandPalette.tsx  # Ctrl+K меню
│   │   │   ├── Sidebar/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── ConversationList.tsx
│   │   │   ├── Settings/
│   │   │   │   └── SettingsPanel.tsx   # Все настройки
│   │   │   ├── FileUpload/
│   │   │   │   └── FileDropzone.tsx
│   │   │   └── SlashCommands/
│   │   │       └── SlashMenu.tsx
│   │   ├── lib/
│   │   │   ├── api.ts           # API клиент
│   │   │   ├── store.ts         # Zustand store
│   │   │   └── types.ts         # TypeScript типы
│   │   └── hooks/
│   ├── package.json
│   ├── next.config.js
│   └── tailwind.config.ts
│
├── backend/                     # Python FastAPI
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── core/
│   │   │   ├── config.py        # Настройки (.env)
│   │   │   ├── database.py      # SQLite (aiosqlite)
│   │   │   └── mimo_client.py   # Клиент mimo run CLI
│   │   ├── api/
│   │   │   ├── chat.py          # POST /api/chat (SSE streaming)
│   │   │   ├── conversations.py # CRUD бесед
│   │   │   ├── templates.py     # CRUD шаблонов
│   │   │   ├── files.py         # Загрузка файлов
│   │   │   └── settings.py      # Настройки + тест провайдера
│   │   ├── models/
│   │   │   ├── conversation.py
│   │   │   ├── message.py
│   │   │   ├── template.py
│   │   │   └── settings.py
│   │   └── services/
│   ├── data/                    # SQLite database
│   ├── uploads/                 # Загруженные файлы
│   ├── requirements.txt
│   └── Dockerfile
│
├── nginx/
│   └── nginx.conf               # Reverse proxy конфигурация
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## API Эндпоинты

### Чат
```
POST /api/chat
Body: { "conversation_id": "...", "messages": [...], "model": "mimo-auto" }
Response: SSE stream с событиями {content}, {done}, {error}
```

### Беседы
```
GET    /api/conversations              # Список бесед
POST   /api/conversations              # Создать беседу
GET    /api/conversations/{id}         # Получить беседу
DELETE /api/conversations/{id}         # Удалить беседу
GET    /api/conversations/{id}/messages # Сообщения беседы
POST   /api/conversations/{id}/messages # Добавить сообщение
```

### Шаблоны
```
GET    /api/templates
POST   /api/templates
PUT    /api/templates/{id}
DELETE /api/templates/{id}
```

### Файлы
```
POST   /api/files/upload
GET    /api/files/{id}
DELETE /api/files/{id}
```

### Настройки
```
GET    /api/settings
PUT    /api/settings
POST   /api/settings/test-provider     # Тест подключения к API
```

## Как работает подключение к MiMo

Backend использует `mimo run --format json` — тот же CLI, что и терминальный интерфейс MiMoCode.

```python
# mimo_client.py — ключевая логика
cmd = [MIMO_EXE, "run", user_message, "--format", "json", "--dangerously-skip-permissions"]
proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
for line in iter(proc.stdout.readline, b""):
    event = json.loads(line)
    if event["type"] == "text":
        yield {"choices": [{"delta": {"content": event["part"]["text"]}}]}
```

**Преимущества:**
- Не нужен отдельный API ключ — используется авторизация MiMoCode
- Автоматическое обновление JWT токенов
- Все модели доступные в MiMoCode доступны и здесь
- Работает с любыми провайдерами настроенных в MiMoCode

## Настройка через .env

```env
# Сервер
HOST=0.0.0.0
PORT=8000

# База данных
DATABASE_URL=sqlite+aiosqlite:///./data/mimochat.db

# CORS
CORS_ORIGINS=http://localhost:3000
```

## Docker деплой

```bash
# Запуск всех сервисов
docker-compose up -d

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
```

## Горячие клавиши

| Комбинация | Действие |
|------------|----------|
| `Ctrl+K` / `Cmd+K` | Command Palette |
| `Ctrl+B` / `Cmd+B` | Боковая панель |
| `Enter` | Отправить сообщение |
| `Shift+Enter` | Новая строка |

## Технологии

| Компонент | Технология |
|-----------|-----------|
| Frontend | React 18, Next.js 14, TypeScript, Tailwind CSS |
| Backend | Python 3.11+, FastAPI, SQLAlchemy, aiosqlite |
| AI Engine | MiMoCode CLI (`mimo run`) |
| БД | SQLite (async) |
| Стриминг | Server-Sent Events (SSE) |

## Лицензия

MIT License

## Автор

[EngineerRM](https://github.com/EngineerRM)
