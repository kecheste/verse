import { http } from "@/shared/services/api-client";
import type { Comment } from "@/shared/types/domain";

export const commentApi = {
  list: (songId: string) => http.get<Comment[]>(`/songs/${songId}/comments`),
  create: (songId: string, body: string) =>
    http.post<Comment>(`/songs/${songId}/comments`, { body }),
  setResolved: (commentId: string, resolved: boolean) =>
    http.patch<Comment>(`/comments/${commentId}`, { resolved }),
  remove: (commentId: string) => http.delete<{ success: boolean }>(`/comments/${commentId}`),
};
