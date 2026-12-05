import type { ChatMessage } from '@/runtime';

export type ConversationMessage = ChatMessage & {
  id: string;
  createdAt: string;
};

export type ConversationState = {
  providerId: string | null;
  messages: ConversationMessage[];
  isSending: boolean;
  error: string | null;
};

export const initialConversationState: ConversationState = {
  providerId: null,
  messages: [],
  isSending: false,
  error: null,
};

export function createMessageId() {
  return `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
