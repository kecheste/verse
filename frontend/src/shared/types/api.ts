export interface ApiListMeta {
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiList<T> {
  items: T[];
  meta: ApiListMeta;
}

export interface ApiErrorPayload {
  message: string;
  code: string;
  details?: Record<string, string>;
}

export type Nullable<T> = T | null;

export type Id = string;

export interface Timestamped {
  createdAt: string;
  updatedAt: string;
}
