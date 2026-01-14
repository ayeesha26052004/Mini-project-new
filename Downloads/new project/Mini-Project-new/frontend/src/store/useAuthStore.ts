import { create, SetState } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
  email: string;
  fullName?: string | null;
  role?: string;
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  setCredentials: (token: string, user: AuthUser) => void;
  clear: () => void;
}

type StoreCreator = (set: SetState<AuthState>) => AuthState;

const store: StoreCreator = (set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  setCredentials: (token: string, user: AuthUser) => set({ token, user, isAuthenticated: true }),
  clear: () => set({ token: null, user: null, isAuthenticated: false })
});

export const useAuthStore = create<AuthState>()(
  persist<AuthState>(store, {
    name: "dr-ai-auth"
  })
);
