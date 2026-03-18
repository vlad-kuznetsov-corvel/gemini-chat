import { useState, useEffect } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { FilePanel } from './components/FilePanel';
import { ConversationList } from './components/ConversationList';
import { useFileSystem } from './hooks/useFileSystem';
import { Conversation, Message } from './types';

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function newConversation(): Conversation {
  return { id: makeId(), title: 'New conversation', messages: [] };
}

function titleFromMessage(text: string): string {
  return text.length > 40 ? text.slice(0, 40).trimEnd() + '…' : text;
}

export default function App() {
  const initial = newConversation();
  const [conversations, setConversations] = useState<Conversation[]>([initial]);
  const [activeId, setActiveId] = useState(initial.id);
  const [loading, setLoading] = useState(false);
  const [clearContext, setClearContext] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') ?? 'light';
  });
  const { files, openFolder, toggleFile, toggleAll, readCheckedFiles } = useFileSystem();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }

  const activeConv = conversations.find((c) => c.id === activeId)!;
  const messages = activeConv.messages;

  function updateActive(updater: (c: Conversation) => Conversation) {
    setConversations((prev) => prev.map((c) => (c.id === activeId ? updater(c) : c)));
  }

  function handleNew() {
    const conv = newConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
  }

  function handleDelete(id: string) {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = newConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(next[0].id);
      }
      return next;
    });
  }

  async function handleSend(text: string) {
    // Build context-enriched message with file contents prepended
    let fullContent = text;
    const checkedFiles = await readCheckedFiles();
    if (checkedFiles.length > 0) {
      const fileBlocks = checkedFiles
        .map((f) => `<file path="${f.path}">\n${f.content}\n</file>`)
        .join('\n');
      fullContent = `${fileBlocks}\n\n${text}`;
    }

    // Display only the raw user message in chat history
    const displayMessages: Message[] = [...messages, { role: 'user', content: text }];

    // Auto-title the conversation from its first user message
    const isFirstMessage = messages.length === 0;
    updateActive((c) => ({
      ...c,
      messages: displayMessages,
      title: isFirstMessage ? titleFromMessage(text) : c.title,
    }));
    setLoading(true);

    // Build API history: only current message when clearContext is on, otherwise full history
    const apiMessages: Message[] = [
      ...(clearContext ? [] : messages),
      { role: 'user', content: fullContent },
    ];

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      updateActive((c) => ({
        ...c,
        messages: [...displayMessages, { role: 'assistant', content: data.response }],
      }));
    } catch (err) {
      console.error(err);
      updateActive((c) => ({
        ...c,
        messages: [
          ...displayMessages,
          { role: 'assistant', content: `Error: ${(err as Error).message}` },
        ],
      }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Gemini Chat</h1>
        <button className="app__theme-btn" onClick={toggleTheme} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>
      <div className="app__body">
        <aside className="app__sidebar">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={setActiveId}
            onNew={handleNew}
            onDelete={handleDelete}
          />
          <FilePanel
            files={files}
            onOpenFolder={openFolder}
            onToggleFile={toggleFile}
            onToggleAll={toggleAll}
          />
        </aside>
        <main className="app__main">
          <ChatWindow messages={messages} loading={loading} />
          <ChatInput
            onSend={handleSend}
            disabled={loading}
            clearContext={clearContext}
            onToggleClearContext={() => setClearContext((v) => !v)}
          />
        </main>
      </div>
    </div>
  );
}
