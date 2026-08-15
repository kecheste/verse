import { http } from "@/shared/services/api-client";
import type { User } from "@/shared/types/domain";



export const userApi = {
  list: () => http.get<User[]>("/users"),
};
