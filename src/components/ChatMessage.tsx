import { Message } from '../types';

interface Props {
  message: Message;
}

export function ChatMessage({ message }: Props) {
  return (
    <div className={`message message--${message.role}`}>
      <div className="message__bubble">{message.content}</div>
    </div>
  );
}
