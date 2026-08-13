import { queryOptions, useQuery } from "@tanstack/react-query";
import { userApi } from "../api/user-api";
import type { User } from "@/shared/types/domain";

export const userKeys = {
  all: ["users"] as const,
};

export const usersQuery = queryOptions({
  queryKey: userKeys.all,
  queryFn: () => userApi.list(),
  staleTime: 5 * 60_000,
});

export function useUsers() {
  return useQuery(usersQuery);
}

/** Convenience lookup so components can resolve author ids to people. */
export function useUserMap(): Map<string, User> {
  const { data } = useUsers();
  return new Map((data ?? []).map((user) => [user.id, user]));
}
