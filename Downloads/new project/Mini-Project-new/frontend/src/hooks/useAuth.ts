import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import api from "../services/api";
import { AuthState, AuthUser, useAuthStore } from "../store/useAuthStore";

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
}

interface UserProfileResponse {
  email: string;
  full_name: string | null;
  role: string;
}

export const useLogin = () => {
  const setCredentials = useAuthStore((state: AuthState) => state.setCredentials);

  return useMutation(
    async ({ email, password }: LoginPayload) => {
      try {
        console.log("Attempting login with:", { email, passwordLength: password.length });
        const { data } = await api.post<LoginResponse>("/auth/login", { email, password });
        console.log("Login response:", data);
        const token = data.access_token;

        const profileResponse = await api.get<UserProfileResponse>("/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Profile response:", profileResponse.data);

        const authUser: AuthUser = {
          email: profileResponse.data.email,
          fullName: profileResponse.data.full_name ?? undefined,
          role: profileResponse.data.role
        };

        setCredentials(token, authUser);

        return { token, user: authUser };
      } catch (error) {
        console.error("Login error:", error);
        const axiosError = error as AxiosError<{ detail?: string }>;
        console.error("Error response:", axiosError.response?.data);
        console.error("Error status:", axiosError.response?.status);
        const message = axiosError.response?.data?.detail ?? "Unable to sign in with those credentials.";
        throw new Error(message);
      }
    },
    {
      retry: false
    }
  );
};

export const useLogout = () => {
  const clear = useAuthStore((state: AuthState) => state.clear);
  return () => clear();
};

interface RegisterPayload {
  email: string;
  password: string;
  full_name: string | null;
}

interface RegisterResponse {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
}

export const useRegister = () => {
  const setCredentials = useAuthStore((state: AuthState) => state.setCredentials);

  return useMutation(
    async ({ email, password, full_name }: RegisterPayload) => {
      try {
        console.log("Attempting registration with:", { email, full_name });
        // Register the user
        const { data: registerData } = await api.post<RegisterResponse>("/auth/register", {
          email,
          password,
          full_name
        });
        console.log("Registration response:", registerData);

        // Auto-login after successful registration
        const { data: loginData } = await api.post<LoginResponse>("/auth/login", { email, password });
        console.log("Auto-login response:", loginData);
        const token = loginData.access_token;

        const profileResponse = await api.get<UserProfileResponse>("/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Profile response:", profileResponse.data);

        const authUser: AuthUser = {
          email: profileResponse.data.email,
          fullName: profileResponse.data.full_name ?? undefined,
          role: profileResponse.data.role
        };

        setCredentials(token, authUser);

        return { token, user: authUser };
      } catch (error) {
        console.error("Registration error:", error);
        const axiosError = error as AxiosError<{ detail?: string }>;
        console.error("Error response:", axiosError.response?.data);
        console.error("Error status:", axiosError.response?.status);
        const message = axiosError.response?.data?.detail ?? "Unable to create account. Please try again.";
        throw new Error(message);
      }
    },
    {
      retry: false
    }
  );
};
