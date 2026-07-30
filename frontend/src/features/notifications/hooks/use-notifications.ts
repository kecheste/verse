import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "../api/notification-api";

export const notificationKeys = {
  all: ["notifications"] as const,
};

export const notificationsQuery = queryOptions({
  queryKey: notificationKeys.all,
  queryFn: () => notificationApi.list(),
  staleTime: 15_000,
});

export function useNotifications() {
  return useQuery(notificationsQuery);
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
