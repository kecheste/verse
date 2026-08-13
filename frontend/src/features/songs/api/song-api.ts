import { http } from "@/shared/services/api-client";
import type { ApiList } from "@/shared/types/api";
import type { AudioIdea, Song, SongVersion, SplitSheet, Task } from "@/shared/types/domain";
import type { AudioIdeaInput, CreateSongInput, VersionInput } from "../schemas/song-schemas";

export interface SongListFilters {
  search?: string;
  status?: string;
  albumId?: string;
}

export const songApi = {
  list: (workspaceId: string, filters: SongListFilters = {}) =>
    http.get<ApiList<Song>>(`/workspaces/${workspaceId}/songs`, { params: filters }),
  detail: (songId: string) => http.get<Song>(`/songs/${songId}`),
  create: (workspaceId: string, input: CreateSongInput) =>
    http.post<Song>(`/workspaces/${workspaceId}/songs`, input),
  update: (songId: string, input: Partial<Song>) => http.patch<Song>(`/songs/${songId}`, input),
  remove: (songId: string) => http.delete<{ success: boolean }>(`/songs/${songId}`),
  versions: (songId: string) => http.get<SongVersion[]>(`/songs/${songId}/versions`),
  createVersion: (songId: string, input: VersionInput) =>
    http.post<SongVersion>(`/songs/${songId}/versions`, input),
  audioIdeas: (songId: string) => http.get<AudioIdea[]>(`/songs/${songId}/audio`),
  createAudioIdea: (songId: string, input: AudioIdeaInput) =>
    http.post<AudioIdea>(`/songs/${songId}/audio`, input),
  splitSheet: (songId: string) => http.get<SplitSheet>(`/songs/${songId}/split-sheet`),
  tasks: (songId: string) => http.get<Task[]>(`/songs/${songId}/tasks`),
  toggleTask: (taskId: string, done: boolean) => http.patch<Task>(`/tasks/${taskId}`, { done }),
};
