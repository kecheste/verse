import { http } from "@/shared/services/api-client";
import type { AppNotification } from "@/shared/types/domain";

export const notificationApi = {
  list: () => http.get<AppNotification[]>("/notifications"),
  markRead: (id: string) => http.patch<AppNotification>(`/notifications/${id}`, { read: true }),
  markAllRead: () => http.post<{ success: boolean }>("/notifications/read-all"),
};
