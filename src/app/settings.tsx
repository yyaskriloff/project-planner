import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ANTHROPIC_MODELS,
  DEFAULT_ANTHROPIC_MODEL,
  fetchOpenAIModelIds,
  useHarness,
  type CreateProviderInput,
  type ProviderProfile,
} from '@/harness';
import { createProviderSchema, updateProviderSchema } from '@/harness/providers/schemas';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  Separator,
  Text,
  useUiTheme,
} from '@/ui';
import { RuntimeError, type ModelOption, type ProviderKind } from '@/runtime';

type FormState = {
  kind: ProviderKind;
  name: string;
  baseUrl: string;
  defaultModel: string;
  apiKey: string;
};

const emptyForm = (kind: ProviderKind): FormState => ({
  kind,
  name: '',
  baseUrl: kind === 'openai-compatible' ? 'https://api.openai.com/v1' : '',
  defaultModel: kind === 'anthropic' ? DEFAULT_ANTHROPIC_MODEL : '',
  apiKey: '',
});

export default function SettingsScreen() {
  const { colors } = useUiTheme();
  const {
    providers,
    providersLoading,
    addProvider,
    editProvider,
    removeProvider,
  } = useHarness();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm('anthropic'));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [openAIModels, setOpenAIModels] = useState<ModelOption[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const title = useMemo(
    () => (editingId ? 'Edit provider' : 'Add provider'),
    [editingId],
  );

  const anthropicOptions = useMemo(
    () => ANTHROPIC_MODELS.map((m) => ({ value: m.id, label: m.label })),
    [],
  );

  const openAIOptions = useMemo(() => {
    const byId = new Map(openAIModels.map((m) => [m.id, m]));
    if (form.defaultModel && !byId.has(form.defaultModel)) {
      byId.set(form.defaultModel, {
        id: form.defaultModel,
        label: form.defaultModel,
      });
    }
    return [...byId.values()].map((m) => ({ value: m.id, label: m.label }));
  }, [openAIModels, form.defaultModel]);

  function resetModelPicker() {
    setOpenAIModels([]);
    setModelsError(null);
  }

  function startCreate(kind: ProviderKind) {
    setEditingId(null);
    setForm(emptyForm(kind));
    setFieldErrors({});
    resetModelPicker();
  }

  function startEdit(provider: ProviderProfile) {
    setEditingId(provider.id);
    setForm({
      kind: provider.kind,
      name: provider.name,
      baseUrl: provider.baseUrl ?? '',
      defaultModel: provider.defaultModel,
      apiKey: '',
    });
    setFieldErrors({});
    setOpenAIModels(
      provider.kind === 'openai-compatible' && provider.defaultModel
        ? [{ id: provider.defaultModel, label: provider.defaultModel }]
        : [],
    );
    setModelsError(null);
  }

  function onBaseUrlChange(baseUrl: string) {
    setForm((f) => ({
      ...f,
      baseUrl,
      defaultModel: f.kind === 'openai-compatible' ? '' : f.defaultModel,
    }));
    if (form.kind === 'openai-compatible') {
      resetModelPicker();
    }
  }

  async function onLoadModels() {
    setLoadingModels(true);
    setModelsError(null);
    try {
      const models = await fetchOpenAIModelIds({
        apiKey: form.apiKey,
        baseUrl: form.baseUrl,
        providerId: editingId ?? undefined,
      });
      setOpenAIModels(models);
      setForm((prev) => ({
        ...prev,
        defaultModel:
          prev.defaultModel && models.some((m) => m.id === prev.defaultModel)
            ? prev.defaultModel
            : (models[0]?.id ?? ''),
      }));
    } catch (error) {
      const message =
        error instanceof RuntimeError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Failed to load models';
      setModelsError(message);
    } finally {
      setLoadingModels(false);
    }
  }

  async function onSave() {
    setSaving(true);
    setFieldErrors({});
    try {
      if (editingId) {
        const payload = {
          id: editingId,
          kind: form.kind,
          name: form.name,
          baseUrl: form.baseUrl,
          defaultModel: form.defaultModel,
          apiKey: form.apiKey || undefined,
        };
        const parsed = updateProviderSchema.safeParse(payload);
        if (!parsed.success) {
          const next: Record<string, string> = {};
          for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? 'form');
            next[key] = issue.message;
          }
          setFieldErrors(next);
          return;
        }
        await editProvider(parsed.data);
      } else {
        const payload: CreateProviderInput =
          form.kind === 'anthropic'
            ? {
                kind: 'anthropic',
                name: form.name,
                baseUrl: form.baseUrl || '',
                defaultModel: form.defaultModel,
                apiKey: form.apiKey,
              }
            : {
                kind: 'openai-compatible',
                name: form.name,
                baseUrl: form.baseUrl,
                defaultModel: form.defaultModel,
                apiKey: form.apiKey,
              };
        const parsed = createProviderSchema.safeParse(payload);
        if (!parsed.success) {
          const next: Record<string, string> = {};
          for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? 'form');
            next[key] = issue.message;
          }
          setFieldErrors(next);
          return;
        }
        await addProvider(parsed.data);
      }
      setEditingId(null);
      setForm(emptyForm(form.kind));
      resetModelPicker();
    } catch (error) {
      Alert.alert(
        'Could not save',
        error instanceof Error ? error.message : 'Unknown error',
      );
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(provider: ProviderProfile) {
    Alert.alert(
      'Delete provider',
      `Remove “${provider.name}” and its stored API key?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void removeProvider(provider.id);
            if (editingId === provider.id) {
              setEditingId(null);
              setForm(emptyForm('anthropic'));
              resetModelPicker();
            }
          },
        },
      ],
    );
  }

  const canLoadModels =
    form.kind === 'openai-compatible' &&
    (Boolean(form.apiKey.trim()) || Boolean(editingId));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="h2">Settings</Text>
        <Text variant="muted">
          API keys are stored in the device keychain / Keystore. Provider metadata lives in local
          SQLite.
        </Text>

        <View style={styles.section}>
          <Text variant="h4">Providers</Text>
          {providersLoading ? <Text variant="muted">Loading…</Text> : null}
          {providers.length === 0 && !providersLoading ? (
            <Text variant="muted">No providers yet.</Text>
          ) : null}
          {providers.map((provider) => (
            <Card key={provider.id}>
              <CardHeader>
                <CardTitle>{provider.name}</CardTitle>
                <CardDescription>
                  {provider.kind}
                  {provider.baseUrl ? ` · ${provider.baseUrl}` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Text variant="small">Model: {provider.defaultModel}</Text>
                <Text variant="muted">Key stored securely (masked)</Text>
                <View style={styles.row}>
                  <Button size="sm" variant="secondary" onPress={() => startEdit(provider)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onPress={() => confirmDelete(provider)}>
                    Delete
                  </Button>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>

        <Separator />

        <View style={styles.section}>
          <Text variant="h4">{title}</Text>
          <View style={styles.kindRow}>
            <Pressable
              onPress={() => startCreate('anthropic')}
              style={[
                styles.kindChip,
                {
                  backgroundColor:
                    form.kind === 'anthropic' ? colors.primary : colors.secondary,
                },
              ]}>
              <Text
                style={{
                  color:
                    form.kind === 'anthropic'
                      ? colors.primaryForeground
                      : colors.secondaryForeground,
                  fontWeight: '600',
                }}>
                Claude
              </Text>
            </Pressable>
            <Pressable
              onPress={() => startCreate('openai-compatible')}
              style={[
                styles.kindChip,
                {
                  backgroundColor:
                    form.kind === 'openai-compatible' ? colors.primary : colors.secondary,
                },
              ]}>
              <Text
                style={{
                  color:
                    form.kind === 'openai-compatible'
                      ? colors.primaryForeground
                      : colors.secondaryForeground,
                  fontWeight: '600',
                }}>
                OpenAI-compatible
              </Text>
            </Pressable>
          </View>

          <Field
            label="Name"
            error={fieldErrors.name}
            value={form.name}
            onChangeText={(name) => setForm((f) => ({ ...f, name }))}
            placeholder="Work Claude / Local Ollama"
          />
          {form.kind === 'openai-compatible' || form.baseUrl !== undefined ? (
            <Field
              label={form.kind === 'openai-compatible' ? 'Base URL' : 'Base URL (optional)'}
              error={fieldErrors.baseUrl}
              value={form.baseUrl}
              onChangeText={onBaseUrlChange}
              placeholder={
                form.kind === 'openai-compatible'
                  ? 'https://api.openai.com/v1'
                  : 'https://api.anthropic.com'
              }
              autoCapitalize="none"
            />
          ) : null}
          <Field
            label={editingId ? 'API key (leave blank to keep)' : 'API key'}
            error={fieldErrors.apiKey}
            value={form.apiKey}
            onChangeText={(apiKey) => setForm((f) => ({ ...f, apiKey }))}
            placeholder="sk-…"
            autoCapitalize="none"
            secureTextEntry
          />

          <View style={styles.field}>
            <Label>Default model</Label>
            {form.kind === 'anthropic' ? (
              <Select
                value={form.defaultModel}
                onValueChange={(defaultModel) => setForm((f) => ({ ...f, defaultModel }))}
                options={anthropicOptions}
                placeholder="Select a Claude model"
              />
            ) : (
              <>
                <Select
                  value={form.defaultModel}
                  onValueChange={(defaultModel) => setForm((f) => ({ ...f, defaultModel }))}
                  options={openAIOptions}
                  placeholder="Load models first"
                  disabled={openAIOptions.length === 0}
                  emptyText="Load models from the API to choose one"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  loading={loadingModels}
                  disabled={!canLoadModels}
                  onPress={() => void onLoadModels()}>
                  Load models
                </Button>
                {modelsError ? (
                  <Text style={{ color: colors.destructive, fontSize: 12 }}>{modelsError}</Text>
                ) : null}
                {!canLoadModels ? (
                  <Text variant="muted">Enter an API key, then load models.</Text>
                ) : null}
              </>
            )}
            {fieldErrors.defaultModel ? (
              <Text style={{ color: colors.destructive, fontSize: 12 }}>
                {fieldErrors.defaultModel}
              </Text>
            ) : null}
          </View>

          <View style={styles.row}>
            {editingId ? (
              <Button
                variant="ghost"
                onPress={() => {
                  setEditingId(null);
                  setForm(emptyForm(form.kind));
                  setFieldErrors({});
                  resetModelPicker();
                }}>
                Cancel
              </Button>
            ) : null}
            <Button loading={saving} onPress={() => void onSave()}>
              {editingId ? 'Update' : 'Save provider'}
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  error,
  ...inputProps
}: {
  label: string;
  error?: string;
} & React.ComponentProps<typeof Input>) {
  const { colors } = useUiTheme();
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <Input {...inputProps} />
      {error ? (
        <Text style={{ color: colors.destructive, fontSize: 12 }}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 48,
  },
  section: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  kindRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kindChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  field: {
    gap: 6,
  },
});
