# Runtime

Isolated LLM execution layer. No React Native UI, no SecureStore, no Drizzle.

Harness injects credentials into each call. This module must never import from `@/harness`, `@/ui`, or `@/app`.
