import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { authApi } from "../api/auth-api";
import { useAuthStore } from "../store/auth-store";
import { tokenStorage } from "@/shared/services/token-storage";
import { ApiError } from "@/shared/services/api-client";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "../schemas/auth-schemas";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export function useCurrentUser() {
  const setUser = useAuthStore((state) => state.setUser);
  const markAnonymous = useAuthStore((state) => state.markAnonymous);

  return useQuery({
    queryKey: authKeys.me(),
    enabled: Boolean(tokenStorage.getAccessToken()),
    retry: false,
    queryFn: async () => {
      try {
        const user = await authApi.me();
        setUser(user);
        return user;
      } catch (error) {
        markAnonymous();
        throw error;
      }
    },
  });
}

export function useLogin() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: async (session) => {
      setSession(session.user, session.accessToken, session.refreshToken);
      queryClient.setQueryData(authKeys.me(), session.user);
      toast.success(`Welcome back, ${session.user.name.split(" ")[0]}`);
      await navigate({ to: "/app/workspaces" });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useRegister() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input),
    onSuccess: async (session) => {
      setSession(session.user, session.accessToken, session.refreshToken);
      queryClient.setQueryData(authKeys.me(), session.user);
      toast.success("Your Verse account is ready");
      await navigate({ to: "/app/workspaces" });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => authApi.forgotPassword(input),
    onSuccess: () => toast.success("If that email exists, a reset link is on the way"),
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useResetPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => authApi.resetPassword(input),
    onSuccess: async () => {
      toast.success("Password updated. Sign in with your new password.");
      await navigate({ to: "/login" });
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const clearSession = useAuthStore((state) => state.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      clearSession();
      await navigate({ to: "/login", replace: true });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(authKeys.me(), user);
      toast.success("Profile updated");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
}
