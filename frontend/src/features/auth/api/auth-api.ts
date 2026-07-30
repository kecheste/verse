import { http } from "@/shared/services/api-client";
import type { User } from "@/shared/types/domain";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "../schemas/auth-schemas";

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  login: (input: LoginInput) => http.post<AuthSession>("/auth/login", input),
  register: (input: RegisterInput) => http.post<AuthSession>("/auth/register", input),
  forgotPassword: (input: ForgotPasswordInput) =>
    http.post<{ success: boolean }>("/auth/forgot-password", input),
  resetPassword: (input: ResetPasswordInput) =>
    http.post<{ success: boolean }>("/auth/reset-password", input),
  logout: () => http.post<{ success: boolean }>("/auth/logout"),
  me: () => http.get<User>("/auth/me"),
  updateProfile: (input: Partial<Pick<User, "name" | "email" | "handle">>) =>
    http.patch<User>("/auth/me", input),
};
