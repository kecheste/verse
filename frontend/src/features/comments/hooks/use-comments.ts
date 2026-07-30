import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commentApi } from "../api/comment-api";
import type { ApiError } from "@/shared/services/api-client";

export const commentKeys = {
  all: ["comments"] as const,
  list: (songId: string) => [...commentKeys.all, songId] as const,
};

export const commentsQuery = (songId: string) =>
  queryOptions({
    queryKey: commentKeys.list(songId),
    queryFn: () => commentApi.list(songId),
  });

export function useCreateComment(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => commentApi.create(songId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentKeys.list(songId) });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useResolveComment(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, resolved }: { commentId: string; resolved: boolean }) =>
      commentApi.setResolved(commentId, resolved),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentKeys.list(songId) });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useDeleteComment(songId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => commentApi.remove(commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentKeys.list(songId) });
      toast.success("Comment deleted");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}
