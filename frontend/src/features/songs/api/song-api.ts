import { http } from "@/shared/services/api-client";
import type { ApiList } from "@/shared/types/api";
import type { AudioIdea, Song, SongVersion, SplitSheet, Task } from "@/shared/types/domain";
import type { AudioIdeaInput, CreateSongInput, VersionInput } from "../schemas/song-schemas";
import type { MusicalDocument } from "@/music/theory/musical-document";

export interface SongListFilters {
  search?: string;
  status?: string;
  albumId?: string;
}

export const songApi = {
  list: (workspaceId: string, filters: SongListFilters = {}) =>
    http.get<ApiList<Song>>(`/workspaces/${workspaceId}/songs`, { params: filters }),
  detail: (workspaceId: string, songId: string) => 
    http.get<Song>(`/songs/${songId}`, { headers: { "x-workspace-id": workspaceId } }),
  create: (workspaceId: string, input: CreateSongInput) =>
    http.post<Song>(`/workspaces/${workspaceId}/songs`, input),
  update: (workspaceId: string, songId: string, input: Partial<Song>) => 
    http.patch<Song>(`/songs/${songId}`, input, { headers: { "x-workspace-id": workspaceId } }),
  updateDocument: (workspaceId: string, songId: string, document: MusicalDocument) =>
    http.put<Song>(`/songs/${songId}/document`, document, { headers: { "x-workspace-id": workspaceId } }),
  remove: (workspaceId: string, songId: string) => 
    http.delete<{ success: boolean }>(`/songs/${songId}`, { headers: { "x-workspace-id": workspaceId } }),
  versions: (workspaceId: string, songId: string) => 
    http.get<SongVersion[]>(`/songs/${songId}/versions`, { headers: { "x-workspace-id": workspaceId } }),
  createVersion: (workspaceId: string, songId: string, input: VersionInput) =>
    http.post<SongVersion>(`/songs/${songId}/versions`, input, { headers: { "x-workspace-id": workspaceId } }),
  audioIdeas: (workspaceId: string, songId: string) => 
    http.get<AudioIdea[]>(`/songs/${songId}/audio`, { headers: { "x-workspace-id": workspaceId } }),
  createAudioIdea: (workspaceId: string, songId: string, input: AudioIdeaInput) =>
    http.post<AudioIdea>(`/songs/${songId}/audio`, input, { headers: { "x-workspace-id": workspaceId } }),
  splitSheet: (workspaceId: string, songId: string) => 
    http.get<SplitSheet>(`/songs/${songId}/split-sheet`, { headers: { "x-workspace-id": workspaceId } }),
  tasks: (workspaceId: string, songId: string) => 
    http.get<Task[]>(`/songs/${songId}/tasks`, { headers: { "x-workspace-id": workspaceId } }),
  toggleTask: (workspaceId: string, taskId: string, done: boolean) => 
    http.patch<Task>(`/tasks/${taskId}`, { done }, { headers: { "x-workspace-id": workspaceId } }),
};
