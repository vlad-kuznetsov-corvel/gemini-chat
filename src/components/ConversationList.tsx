import { Conversation } from '../types';

interface Props {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function ConversationList({ conversations, activeId, onSelect, onNew, onDelete }: Props) {
  return (
    <div className="conv-list">
      <div className="conv-list__header">
        <span className="conv-list__title">Conversations</span>
        <button className="conv-list__new-btn" onClick={onNew} title="New conversation">
          +
        </button>
      </div>
      <ul className="conv-list__items">
        {conversations.map((c) => (
          <li key={c.id} className="conv-list__row">
            <button
              className={`conv-list__item${c.id === activeId ? ' conv-list__item--active' : ''}`}
              onClick={() => onSelect(c.id)}
              title={c.title}
            >
              {c.title}
            </button>
            <button
              className="conv-list__delete-btn"
              onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
              title="Delete conversation"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
