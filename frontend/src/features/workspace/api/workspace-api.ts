import { http } from "@/shared/services/api-client";
import type { ApiList } from "@/shared/types/api";
import type { Album, Task, User, Workspace } from "@/shared/types/domain";

export interface CreateWorkspaceInput {
  name: string;
  description: string;
}

export const workspaceApi = {
  list: (search?: string) => http.get<ApiList<Workspace>>("/workspaces", { params: { search } }),
  detail: (workspaceId: string) => http.get<Workspace>(`/workspaces/${workspaceId}`),
  members: (workspaceId: string) => http.get<User[]>(`/workspaces/${workspaceId}/members`),
  albums: (workspaceId: string) => http.get<Album[]>(`/workspaces/${workspaceId}/albums`),
  tasks: (workspaceId: string) => http.get<Task[]>(`/workspaces/${workspaceId}/tasks`),
  create: (input: CreateWorkspaceInput) => http.post<Workspace>("/workspaces", input),
};
