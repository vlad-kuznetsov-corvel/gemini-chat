import { useState, KeyboardEvent } from 'react';

interface Props {
  onSend: (text: string) => void;
  disabled: boolean;
  clearContext: boolean;
  onToggleClearContext: () => void;
}

export function ChatInput({ onSend, disabled, clearContext, onToggleClearContext }: Props) {
  const [text, setText] = useState('');

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="chat-input">
      <label className="chat-input__clear-ctx">
        <input
          type="checkbox"
          checked={clearContext}
          onChange={onToggleClearContext}
          disabled={disabled}
        />
        Clear context on send
      </label>
      <textarea
        className="chat-input__textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
        disabled={disabled}
        rows={3}
      />
      <button className="chat-input__send" onClick={handleSend} disabled={disabled || !text.trim()}>
        Send
      </button>
    </div>
  );
}
