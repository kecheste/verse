import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { songApi, type SongListFilters } from "../api/song-api";
import type { ApiError } from "@/shared/services/api-client";
import type { Song } from "@/shared/types/domain";
import type { AudioIdeaInput, CreateSongInput, VersionInput } from "../schemas/song-schemas";
import type { MusicalDocument } from "@/music/theory/musical-document";

export const songKeys = {
  all: ["songs"] as const,
  list: (workspaceId: string, filters: SongListFilters) =>
    [...songKeys.all, "list", workspaceId, filters] as const,
  detail: (workspaceId: string, songId: string) => [...songKeys.all, "detail", workspaceId, songId] as const,
  versions: (workspaceId: string, songId: string) => [...songKeys.all, workspaceId, songId, "versions"] as const,
  audio: (workspaceId: string, songId: string) => [...songKeys.all, workspaceId, songId, "audio"] as const,
  splitSheet: (workspaceId: string, songId: string) => [...songKeys.all, workspaceId, songId, "split-sheet"] as const,
  tasks: (workspaceId: string, songId: string) => [...songKeys.all, workspaceId, songId, "tasks"] as const,
};

export const songListQuery = (workspaceId: string, filters: SongListFilters = {}) =>
  queryOptions({
    queryKey: songKeys.list(workspaceId, filters),
    queryFn: () => songApi.list(workspaceId, filters),
  });

export const songDetailQuery = (workspaceId: string, songId: string) =>
  queryOptions({
    queryKey: songKeys.detail(workspaceId, songId),
    queryFn: () => songApi.detail(workspaceId, songId),
  });

export const songVersionsQuery = (workspaceId: string, songId: string) =>
  queryOptions({
    queryKey: songKeys.versions(workspaceId, songId),
    queryFn: () => songApi.versions(workspaceId, songId),
  });

export const songAudioQuery = (workspaceId: string, songId: string) =>
  queryOptions({
    queryKey: songKeys.audio(workspaceId, songId),
    queryFn: () => songApi.audioIdeas(workspaceId, songId),
  });

export const songSplitSheetQuery = (workspaceId: string, songId: string) =>
  queryOptions({
    queryKey: songKeys.splitSheet(workspaceId, songId),
    queryFn: () => songApi.splitSheet(workspaceId, songId),
  });

export const songTasksQuery = (workspaceId: string, songId: string) =>
  queryOptions({
    queryKey: songKeys.tasks(workspaceId, songId),
    queryFn: () => songApi.tasks(workspaceId, songId),
  });

export function useSongs(workspaceId: string, filters: SongListFilters = {}) {
  return useQuery(songListQuery(workspaceId, filters));
}

export function useCreateSong(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSongInput) => songApi.create(workspaceId, input),
    onSuccess: async (song) => {
      await queryClient.invalidateQueries({ queryKey: songKeys.all });
      toast.success(`"${song.title}" added`);
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useUpdateSong(workspaceId: string, songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Song>) => songApi.update(workspaceId, songId, input),
    onSuccess: async (song) => {
      queryClient.setQueryData(songKeys.detail(workspaceId, songId), song);
      await queryClient.invalidateQueries({ queryKey: songKeys.all });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useUpdateDocument(workspaceId: string, songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (document: MusicalDocument) => songApi.updateDocument(workspaceId, songId, document),
    onSuccess: async (song) => {
      queryClient.setQueryData(songKeys.detail(workspaceId, songId), song);
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useCreateVersion(workspaceId: string, songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VersionInput) => songApi.createVersion(workspaceId, songId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.versions(workspaceId, songId) });
      toast.success("Version saved");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useCreateAudioIdea(workspaceId: string, songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AudioIdeaInput) => songApi.createAudioIdea(workspaceId, songId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.audio(workspaceId, songId) });
      toast.success("Audio idea uploaded");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useToggleTask(workspaceId: string, songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, done }: { taskId: string; done: boolean }) =>
      songApi.toggleTask(workspaceId, taskId, done),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.tasks(workspaceId, songId) });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}
