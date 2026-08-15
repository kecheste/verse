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

interface BackendAuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
  };
}

const mapSession = (res: BackendAuthResponse): AuthSession => ({
  user: res.user,
  accessToken: res.tokens.accessToken,
  refreshToken: res.tokens.refreshToken,
});

export const authApi = {
  login: async (input: LoginInput) => {
    const res = await http.post<BackendAuthResponse>("/auth/login", input);
    return mapSession(res);
  },
  register: async (input: RegisterInput) => {
    const { confirmPassword, ...payload } = input;
    const res = await http.post<BackendAuthResponse>("/auth/register", payload);
    return mapSession(res);
  },
  forgotPassword: (input: ForgotPasswordInput) =>
    http.post<{ success: boolean }>("/auth/forgot-password", input),
  resetPassword: (input: ResetPasswordInput) =>
    http.post<{ success: boolean }>("/auth/reset-password", input),
  logout: () => http.post<{ success: boolean }>("/auth/logout"),
  me: () => http.get<User>("/users/me"),
  updateProfile: (input: Partial<Pick<User, "firstName" | "lastName" | "email" | "handle">>) =>
    http.patch<User>("/users/me", input),
};
