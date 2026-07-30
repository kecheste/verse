/**
 * Application configuration. Values are read once at module load so the rest
 * of the app never touches `import.meta.env` directly.
 */
export const appConfig = {
  name: "Verse",
  description: "A collaborative songwriting workspace for modern musicians.",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  /** When true, requests are resolved by the in-memory mock backend. */
  useMockApi: (import.meta.env.VITE_API_BASE_URL ?? "") === "",
  requestTimeoutMs: 15_000,
  storageKeys: {
    theme: "verse.theme",
    accessToken: "verse.access-token",
    refreshToken: "verse.refresh-token",
    sidebar: "verse.sidebar",
  },
} as const;

export type AppConfig = typeof appConfig;
