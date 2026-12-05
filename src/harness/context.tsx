import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  createMessageId,
  initialConversationState,
  type ConversationMessage,
  type ConversationState,
} from '@/harness/conversation/store';
import { sendConversationTurn } from '@/harness/conversation/send';
import {
  createProvider,
  deleteProvider,
  listProviders,
  updateProvider,
  type ProviderProfile,
} from '@/harness/providers/repository';
import type {
  CreateProviderInput,
  UpdateProviderInput,
} from '@/harness/providers/schemas';
import { RuntimeError } from '@/runtime';

type HarnessContextValue = {
  providers: ProviderProfile[];
  providersLoading: boolean;
  refreshProviders: () => Promise<void>;
  addProvider: (input: CreateProviderInput) => Promise<ProviderProfile>;
  editProvider: (input: UpdateProviderInput) => Promise<ProviderProfile>;
  removeProvider: (id: string) => Promise<void>;
  conversation: ConversationState;
  setProviderId: (id: string | null) => void;
  clearConversation: () => void;
  sendMessage: (content: string) => Promise<void>;
};

const HarnessContext = createContext<HarnessContextValue | null>(null);

export function HarnessProvider({ children }: { children: ReactNode }) {
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [conversation, setConversation] = useState<ConversationState>(
    initialConversationState,
  );

  const applyProviderList = useCallback((rows: ProviderProfile[]) => {
    setProviders(rows);
    setConversation((prev) => {
      if (prev.providerId && rows.some((p) => p.id === prev.providerId)) {
        return prev;
      }
      return { ...prev, providerId: rows[0]?.id ?? null };
    });
    setProvidersLoading(false);
  }, []);

  const refreshProviders = useCallback(async () => {
    const rows = await listProviders();
    applyProviderList(rows);
  }, [applyProviderList]);

  useEffect(() => {
    let cancelled = false;
    void listProviders().then((rows) => {
      if (!cancelled) {
        applyProviderList(rows);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyProviderList]);

  const addProvider = useCallback(
    async (input: CreateProviderInput) => {
      const created = await createProvider(input);
      await refreshProviders();
      setConversation((prev) => ({
        ...prev,
        providerId: prev.providerId ?? created.id,
      }));
      return created;
    },
    [refreshProviders],
  );

  const editProvider = useCallback(
    async (input: UpdateProviderInput) => {
      const updated = await updateProvider(input);
      await refreshProviders();
      return updated;
    },
    [refreshProviders],
  );

  const removeProvider = useCallback(
    async (id: string) => {
      await deleteProvider(id);
      setConversation((prev) => ({
        ...prev,
        providerId: prev.providerId === id ? null : prev.providerId,
      }));
      await refreshProviders();
    },
    [refreshProviders],
  );

  const setProviderId = useCallback((id: string | null) => {
    setConversation((prev) => ({ ...prev, providerId: id, error: null }));
  }, []);

  const clearConversation = useCallback(() => {
    setConversation((prev) => ({
      ...prev,
      messages: [],
      error: null,
      isSending: false,
    }));
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    let providerId: string | null = null;
    let history: ConversationMessage[] = [];

    setConversation((prev) => {
      providerId = prev.providerId;
      const userMessage: ConversationMessage = {
        id: createMessageId(),
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      history = [...prev.messages, userMessage];
      return {
        ...prev,
        messages: history,
        isSending: true,
        error: null,
      };
    });

    if (!providerId) {
      setConversation((prev) => ({
        ...prev,
        isSending: false,
        error: 'Select a provider in Settings first',
      }));
      return;
    }

    try {
      const assistant = await sendConversationTurn({
        providerId,
        messages: history.map(({ role, content }) => ({ role, content })),
      });

      setConversation((prev) => ({
        ...prev,
        isSending: false,
        messages: [
          ...prev.messages,
          {
            id: createMessageId(),
            role: 'assistant',
            content: assistant.content,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    } catch (error) {
      const message =
        error instanceof RuntimeError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Failed to send message';
      setConversation((prev) => ({
        ...prev,
        isSending: false,
        error: message,
      }));
    }
  }, []);

  const value = useMemo<HarnessContextValue>(
    () => ({
      providers,
      providersLoading,
      refreshProviders,
      addProvider,
      editProvider,
      removeProvider,
      conversation,
      setProviderId,
      clearConversation,
      sendMessage,
    }),
    [
      providers,
      providersLoading,
      refreshProviders,
      addProvider,
      editProvider,
      removeProvider,
      conversation,
      setProviderId,
      clearConversation,
      sendMessage,
    ],
  );

  return (
    <HarnessContext.Provider value={value}>{children}</HarnessContext.Provider>
  );
}

export function useHarness() {
  const ctx = useContext(HarnessContext);
  if (!ctx) {
    throw new Error('useHarness must be used within HarnessProvider');
  }
  return ctx;
}
