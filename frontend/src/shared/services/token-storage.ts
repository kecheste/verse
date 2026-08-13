import { appConfig } from "@/app/config/app.config";

const memoryStore = new Map<string, string>();

const isBrowser = (): boolean => typeof window !== "undefined";

const read = (key: string): string | null => {
  if (!isBrowser()) return memoryStore.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
};

const write = (key: string, value: string): void => {
  memoryStore.set(key, value);
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — memory fallback already set */
  }
};

const remove = (key: string): void => {
  memoryStore.delete(key);
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
};

/** Single source of truth for auth tokens, shared by the API client and auth feature. */
export const tokenStorage = {
  getAccessToken: (): string | null => read(appConfig.storageKeys.accessToken),
  getRefreshToken: (): string | null => read(appConfig.storageKeys.refreshToken),
  setTokens: (accessToken: string, refreshToken: string): void => {
    write(appConfig.storageKeys.accessToken, accessToken);
    write(appConfig.storageKeys.refreshToken, refreshToken);
  },
  clear: (): void => {
    remove(appConfig.storageKeys.accessToken);
    remove(appConfig.storageKeys.refreshToken);
  },
};

export const localStore = { read, write, remove };
