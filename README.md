# Gemini Chat

A web-based chat interface for Google Gemini models, powered by Vertex AI. Features a React frontend with an Express backend, multi-conversation management, file context injection, and light/dark theme support.

## Features

- **Multi-conversation sidebar** — create, switch between, and delete conversations
- **File context injection** — open a local folder and select files to include as context in your messages
- **Clear context mode** — send a single-turn message without conversation history
- **Light/dark theme** — persisted via `localStorage`
- **Streaming-ready architecture** — backend proxies requests to Vertex AI

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite |
| Backend | Node.js, Express, ts-node |
| AI | Google Gemini via `@google-cloud/vertexai` |
| Auth | GCP Application Default Credentials (ADC) |

## Prerequisites

- Node.js 18+
- A Google Cloud project with the Vertex AI API enabled
- A GCP service account key file (or other ADC-compatible credentials)
- Chrome or Edge (File System Access API is required for the file panel)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description |
   |----------|-------------|
   | `GOOGLE_APPLICATION_CREDENTIALS` | Absolute path to your GCP service account JSON key |
   | `VERTEX_AI_PROJECT_ID` | Your GCP project ID |
   | `VERTEX_AI_LOCATION` | Vertex AI region (e.g. `us-central1`) |
   | `VERTEX_AI_MODEL_ID` | Model to use (e.g. `gemini-2.5-pro`) |
   | `PORT` | Port for the Express server (default `3001`) |

3. **Run in development mode**

   ```bash
   npm run dev
   ```

   This starts the Vite dev server on `http://localhost:5173` and the Express API server on `http://localhost:3001`. Vite proxies `/api` requests to the Express server.

## Project structure

```
gemini-chat/
├── server/
│   └── index.ts          # Express server, POST /api/chat
├── src/
│   ├── components/
│   │   ├── ChatInput.tsx       # Message input bar
│   │   ├── ChatMessage.tsx     # Single message bubble
│   │   ├── ChatWindow.tsx      # Message list
│   │   ├── ConversationList.tsx# Sidebar conversation list
│   │   └── FilePanel.tsx       # File tree with checkboxes
│   ├── hooks/
│   │   └── useFileSystem.ts    # File System Access API logic
│   ├── utils/
│   │   └── fileFilters.ts      # Allowed extensions, excluded dirs, size limits
│   ├── types.ts            # Message, Conversation, FileEntry interfaces
│   ├── App.tsx             # Root component and state
│   └── main.tsx            # React entry point
├── .env.example
├── package.json
├── tsconfig.json           # Frontend TypeScript config
├── tsconfig.server.json    # Backend TypeScript config (CommonJS)
└── vite.config.ts
```

## File context feature

1. Click "Open folder" in the sidebar to pick a local directory
2. Check the files you want to include as context
3. Send a message — checked file contents are prepended to the API request as `<file path="...">` blocks
4. The chat display shows only your raw message; file contents are sent silently to the model

**Limits:** 200 KB max per file; a warning is shown when total context exceeds 500 KB.

## Building for production

```bash
npm run build
```

The compiled frontend is output to `dist/`. Serve it with your preferred static file host alongside the Express server.
