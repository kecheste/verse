import { create } from "zustand";
import type { User } from "@/shared/types/domain";
import { tokenStorage } from "@/shared/services/token-storage";

interface AuthState {
  user: User | null;
  status: "unknown" | "authenticated" | "anonymous";
  setSession: (user: User, accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
  markAnonymous: () => void;
}

/**
 * Holds the identity of the signed-in user for guard decisions.
 * Everything else about the user is fetched through TanStack Query.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  status: "unknown",
  setSession: (user, accessToken, refreshToken) => {
    tokenStorage.setTokens(accessToken, refreshToken);
    set({ user, status: "authenticated" });
  },
  setUser: (user) => set({ user, status: "authenticated" }),
  clearSession: () => {
    tokenStorage.clear();
    set({ user: null, status: "anonymous" });
  },
  markAnonymous: () => set({ user: null, status: "anonymous" }),
}));
