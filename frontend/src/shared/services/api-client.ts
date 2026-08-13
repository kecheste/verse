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

/** Thin typed helpers so features never touch axios directly. */
export const http = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    (await apiClient.get<T>(url, config)).data,
  post: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    (await apiClient.post<T>(url, data, config)).data,
  patch: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    (await apiClient.patch<T>(url, data, config)).data,
  put: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
    (await apiClient.put<T>(url, data, config)).data,
  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    (await apiClient.delete<T>(url, config)).data,
};
