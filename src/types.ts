export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}

export interface FileEntry {
  name: string;
  path: string;
  handle: FileSystemFileHandle;
  size: number;
  checked: boolean;
}
