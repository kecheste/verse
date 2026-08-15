import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ApiErrorPayload } from "@/shared/types/api";
import { appConfig } from "@/app/config/app.config";
import { mockAdapter } from "./mock/mock-adapter";
import { tokenStorage } from "./token-storage";
import { useUiStore } from "@/shared/store/ui-store";

/** Normalised error surfaced to every consumer of the API layer. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isOffline(): boolean {
    return this.status === 0;
  }
}

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
  _refreshAttempted?: boolean;
}

const RETRY_LIMIT = 2;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const toApiError = (error: AxiosError<ApiErrorPayload>): ApiError => {
  if (!error.response) {
    return new ApiError(0, "You appear to be offline. Check your connection.", "network_error");
  }
  const payload = error.response.data;
  return new ApiError(
    error.response.status,
    payload?.message ?? error.message ?? "Something went wrong.",
    payload?.code ?? "unknown_error",
    payload?.details,
  );
};

let refreshPromise: Promise<string | null> | null = null;

const createApiClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: appConfig.useMockApi ? "" : appConfig.apiBaseUrl,
    timeout: appConfig.requestTimeoutMs,
    headers: { "Content-Type": "application/json" },
    adapter: appConfig.useMockApi ? mockAdapter : undefined,
  });

  instance.interceptors.request.use((config) => {
    const token = tokenStorage.getAccessToken();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
    config.headers.set("X-Client", appConfig.name);

    // Inject workspace header from UI store if present
    const activeWorkspaceId = useUiStore.getState().activeWorkspaceId;
    if (activeWorkspaceId) {
      config.headers.set("x-workspace-id", activeWorkspaceId);
    }

    if (!appConfig.useMockApi && config.url) {
      let rewrittenUrl = config.url;

      // 1. Rewrite /workspaces/:workspaceId/songs -> /songs
      // 2. Rewrite /workspaces/:workspaceId/members -> /members
      // 3. Rewrite /workspaces/:workspaceId/albums -> /albums
      // 4. Rewrite /workspaces/:workspaceId/tasks -> /tasks
      const workspaceSubresourceRegex =
        /^\/workspaces\/([^\/]+)\/(songs|members|albums|tasks)(.*)$/;
      const match = rewrittenUrl.match(workspaceSubresourceRegex);
      if (match) {
        const workspaceId = match[1];
        const resource = match[2];
        const rest = match[3];
        config.headers.set("x-workspace-id", workspaceId);
        rewrittenUrl = `/${resource}${rest}`;
      }

      // Also inject header for /workspaces/:workspaceId
      const workspaceDetailRegex = /^\/workspaces\/([^\/]+)$/;
      const detailMatch = rewrittenUrl.match(workspaceDetailRegex);
      if (detailMatch) {
        config.headers.set("x-workspace-id", detailMatch[1]);
      }

      // Also rewrite song-specific resources:
      // - /songs/:songId/versions -> /versions/song/:songId (GET)
      // - /songs/:songId/versions -> /versions (POST)
      const versionMatch = rewrittenUrl.match(/^\/songs\/([^\/]+)\/versions$/);
      if (versionMatch) {
        const songId = versionMatch[1];
        if (config.method?.toLowerCase() === "get") {
          rewrittenUrl = `/versions/song/${songId}`;
        } else if (config.method?.toLowerCase() === "post") {
          rewrittenUrl = `/versions`;
          const body = config.data || {};
          config.data = {
            songId,
            versionName: body.label || "Untitled Version",
            changelog: body.summary || "",
          };
        }
      }

      // - /songs/:songId/audio -> /audio/song/:songId (GET)
      // - /songs/:songId/audio -> /audio (POST)
      const audioMatch = rewrittenUrl.match(/^\/songs\/([^\/]+)\/audio$/);
      if (audioMatch) {
        const songId = audioMatch[1];
        if (config.method?.toLowerCase() === "get") {
          rewrittenUrl = `/audio/song/${songId}`;
        } else if (config.method?.toLowerCase() === "post") {
          rewrittenUrl = `/audio`;
          const body = config.data || {};
          config.data = {
            songId,
            title: body.title || "Untitled Audio",
            objectName: body.objectName || "temp-object-name",
            bucket: body.bucket || "audio",
            mimeType: body.mimeType || "audio/mpeg",
            fileSize: body.fileSize || 0,
            durationSeconds: body.durationSeconds || 0,
            tags: body.tags || [],
          };
        }
      }

      // - /songs/:songId/tasks -> /tasks/song/:songId (GET)
      const tasksMatch = rewrittenUrl.match(/^\/songs\/([^\/]+)\/tasks$/);
      if (tasksMatch) {
        const songId = tasksMatch[1];
        rewrittenUrl = `/tasks/song/${songId}`;
      }

      // - /songs/:songId/comments -> /comments/song/:songId (GET)
      // - /songs/:songId/comments -> /comments (POST)
      const commentsMatch = rewrittenUrl.match(/^\/songs\/([^\/]+)\/comments$/);
      if (commentsMatch) {
        const songId = commentsMatch[1];
        if (config.method?.toLowerCase() === "get") {
          rewrittenUrl = `/comments/song/${songId}`;
        } else if (config.method?.toLowerCase() === "post") {
          rewrittenUrl = `/comments`;
          const body = config.data || {};
          config.data = {
            songId,
            content: body.body || "",
            sectionId: body.sectionId,
            lineIndex: body.lineIndex,
            parentId: body.parentId,
          };
        }
      }

      config.url = rewrittenUrl;
    }

    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiErrorPayload>) => {
      const config = error.config as RetryableConfig | undefined;
      const status = error.response?.status ?? 0;

      if (config && status === 401 && !config._refreshAttempted) {
        config._refreshAttempted = true;
        const token = await refreshAccessToken();
        if (token) {
          config.headers.set("Authorization", `Bearer ${token}`);
          return instance.request(config);
        }
        tokenStorage.clear();
      }

      if (config && (RETRYABLE_STATUS.has(status) || status === 0)) {
        const attempt = (config._retryCount ?? 0) + 1;
        if (attempt <= RETRY_LIMIT) {
          config._retryCount = attempt;
          await wait(2 ** attempt * 200);
          return instance.request(config);
        }
      }

      return Promise.reject(toApiError(error));
    },
  );

  return instance;
};

export const apiClient = createApiClient();

/** Refreshes the access token at most once concurrently. */
async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  refreshPromise ??= (async () => {
    try {
      const response = await axios.request<{ accessToken: string; refreshToken: string }>({
        url: "/auth/refresh",
        method: "post",
        baseURL: appConfig.useMockApi ? "" : appConfig.apiBaseUrl,
        adapter: appConfig.useMockApi ? mockAdapter : undefined,
        data: { refreshToken },
      });
      tokenStorage.setTokens(response.data.accessToken, response.data.refreshToken);
      return response.data.accessToken;
    } catch {
      tokenStorage.clear();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const unwrap = (res: any) => {
  if (res && typeof res === "object" && "success" in res && "data" in res) {
    return res.data;
  }
  return res;
};

/** Thin typed helpers so features never touch axios directly. */
export const http = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    unwrap((await apiClient.get<any>(url, config)).data),
  post: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    unwrap((await apiClient.post<any>(url, data, config)).data),
  patch: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    unwrap((await apiClient.patch<any>(url, data, config)).data),
  put: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    unwrap((await apiClient.put<any>(url, data, config)).data),
  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    unwrap((await apiClient.delete<any>(url, config)).data),
};
