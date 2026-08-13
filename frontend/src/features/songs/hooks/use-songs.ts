import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { songApi, type SongListFilters } from "../api/song-api";
import type { ApiError } from "@/shared/services/api-client";
import type { Song } from "@/shared/types/domain";
import type { AudioIdeaInput, CreateSongInput, VersionInput } from "../schemas/song-schemas";

export const songKeys = {
  all: ["songs"] as const,
  list: (workspaceId: string, filters: SongListFilters) =>
    [...songKeys.all, "list", workspaceId, filters] as const,
  detail: (songId: string) => [...songKeys.all, "detail", songId] as const,
  versions: (songId: string) => [...songKeys.all, songId, "versions"] as const,
  audio: (songId: string) => [...songKeys.all, songId, "audio"] as const,
  splitSheet: (songId: string) => [...songKeys.all, songId, "split-sheet"] as const,
  tasks: (songId: string) => [...songKeys.all, songId, "tasks"] as const,
};

export const songListQuery = (workspaceId: string, filters: SongListFilters = {}) =>
  queryOptions({
    queryKey: songKeys.list(workspaceId, filters),
    queryFn: () => songApi.list(workspaceId, filters),
  });

export const songDetailQuery = (songId: string) =>
  queryOptions({
    queryKey: songKeys.detail(songId),
    queryFn: () => songApi.detail(songId),
  });

export const songVersionsQuery = (songId: string) =>
  queryOptions({
    queryKey: songKeys.versions(songId),
    queryFn: () => songApi.versions(songId),
  });

export const songAudioQuery = (songId: string) =>
  queryOptions({
    queryKey: songKeys.audio(songId),
    queryFn: () => songApi.audioIdeas(songId),
  });

export const songSplitSheetQuery = (songId: string) =>
  queryOptions({
    queryKey: songKeys.splitSheet(songId),
    queryFn: () => songApi.splitSheet(songId),
  });

export const songTasksQuery = (songId: string) =>
  queryOptions({
    queryKey: songKeys.tasks(songId),
    queryFn: () => songApi.tasks(songId),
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

export function useUpdateSong(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Song>) => songApi.update(songId, input),
    onSuccess: async (song) => {
      queryClient.setQueryData(songKeys.detail(songId), song);
      await queryClient.invalidateQueries({ queryKey: songKeys.all });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useCreateVersion(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VersionInput) => songApi.createVersion(songId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.versions(songId) });
      toast.success("Version saved");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useCreateAudioIdea(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AudioIdeaInput) => songApi.createAudioIdea(songId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.audio(songId) });
      toast.success("Audio idea uploaded");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useToggleTask(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, done }: { taskId: string; done: boolean }) =>
      songApi.toggleTask(taskId, done),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: songKeys.tasks(songId) });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}
