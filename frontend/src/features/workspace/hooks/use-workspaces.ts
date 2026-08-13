import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { workspaceApi, type CreateWorkspaceInput } from "../api/workspace-api";
import type { ApiError } from "@/shared/services/api-client";

export const workspaceKeys = {
  all: ["workspaces"] as const,
  list: (search: string) => [...workspaceKeys.all, "list", search] as const,
  detail: (id: string) => [...workspaceKeys.all, "detail", id] as const,
  members: (id: string) => [...workspaceKeys.all, id, "members"] as const,
  albums: (id: string) => [...workspaceKeys.all, id, "albums"] as const,
  tasks: (id: string) => [...workspaceKeys.all, id, "tasks"] as const,
};

export const workspaceListQuery = (search = "") =>
  queryOptions({
    queryKey: workspaceKeys.list(search),
    queryFn: () => workspaceApi.list(search),
    staleTime: 30_000,
  });

export const workspaceDetailQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: workspaceKeys.detail(workspaceId),
    queryFn: () => workspaceApi.detail(workspaceId),
  });

export const workspaceMembersQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: workspaceKeys.members(workspaceId),
    queryFn: () => workspaceApi.members(workspaceId),
    staleTime: 60_000,
  });

export const workspaceAlbumsQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: workspaceKeys.albums(workspaceId),
    queryFn: () => workspaceApi.albums(workspaceId),
  });

export const workspaceTasksQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: workspaceKeys.tasks(workspaceId),
    queryFn: () => workspaceApi.tasks(workspaceId),
  });

export function useWorkspaces(search = "") {
  return useQuery(workspaceListQuery(search));
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkspaceInput) => workspaceApi.create(input),
    onSuccess: async (workspace) => {
      await queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`${workspace.name} created`);
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}
