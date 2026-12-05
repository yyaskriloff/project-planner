import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useHarness } from '@/harness';
import { Button, Card, CardContent, Separator, Text, Textarea, useUiTheme } from '@/ui';

export default function ChatScreen() {
  const { colors } = useUiTheme();
  const { providers, conversation, setProviderId, clearConversation, sendMessage } =
    useHarness();
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList>(null);

  const selected = providers.find((p) => p.id === conversation.providerId);

  async function onSend() {
    const content = draft;
    setDraft('');
    await sendMessage(content);
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}>
        <View style={styles.header}>
          <Text variant="h3">Chat</Text>
          <Text variant="muted">
            In-session only — cleared when the app restarts.
          </Text>
          <View style={styles.providerRow}>
            {providers.length === 0 ? (
              <Text variant="muted">Add a provider in Settings to start.</Text>
            ) : (
              providers.map((provider) => {
                const active = provider.id === conversation.providerId;
                return (
                  <Pressable
                    key={provider.id}
                    onPress={() => setProviderId(provider.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.secondary,
                        borderColor: colors.border,
                      },
                    ]}>
                    <Text
                      style={{
                        color: active ? colors.primaryForeground : colors.secondaryForeground,
                        fontSize: 13,
                        fontWeight: '600',
                      }}>
                      {provider.name}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>
          {selected ? (
            <Text variant="small">
              Model: {selected.defaultModel} · {selected.kind}
            </Text>
          ) : null}
        </View>

        <Separator />

        <FlatList
          ref={listRef}
          data={conversation.messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text variant="muted" style={styles.empty}>
              Send a message to begin the conversation.
            </Text>
          }
          renderItem={({ item }) => (
            <Card
              style={[
                styles.bubble,
                {
                  alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: item.role === 'user' ? colors.primary : colors.card,
                },
              ]}>
              <CardContent style={styles.bubbleContent}>
                <Text
                  style={{
                    color:
                      item.role === 'user' ? colors.primaryForeground : colors.cardForeground,
                  }}>
                  {item.content}
                </Text>
              </CardContent>
            </Card>
          )}
        />

        {conversation.error ? (
          <Text style={[styles.error, { color: colors.destructive }]}>
            {conversation.error}
          </Text>
        ) : null}

        <View style={[styles.composer, { borderTopColor: colors.border }]}>
          <Textarea
            value={draft}
            onChangeText={setDraft}
            placeholder="Message…"
            editable={!conversation.isSending}
            style={styles.composerInput}
          />
          <View style={styles.composerActions}>
            <Button variant="ghost" size="sm" onPress={clearConversation}>
              Clear
            </Button>
            <Button
              size="sm"
              loading={conversation.isSending}
              disabled={!draft.trim() || !conversation.providerId}
              onPress={() => void onSend()}>
              Send
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 8,
  },
  providerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  listContent: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  empty: {
    textAlign: 'center',
    marginTop: 48,
  },
  bubble: {
    maxWidth: '88%',
  },
  bubbleContent: {
    paddingTop: 12,
  },
  error: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 13,
  },
  composer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 12,
    gap: 8,
  },
  composerInput: {
    minHeight: 72,
  },
  composerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
});
