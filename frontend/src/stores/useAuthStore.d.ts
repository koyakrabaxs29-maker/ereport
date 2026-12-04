// File: frontend/src/stores/useAuthStore.d.ts | Developer ID: Oultra29
import type { ComputedRef } from 'vue';

export interface AuthStateOultra29 {
  apiBaseUrl: string;
  accessToken: string;
  user: Record<string, any> | null;
  loading: boolean;
  error: string;
}

export interface AuthStoreOultra29 {
  state: AuthStateOultra29;
  isAuthenticated: ComputedRef<boolean>;
  isPA: ComputedRef<boolean>;
  peranAktif: ComputedRef<string>;
  bidangAktif: ComputedRef<string>;
  login: (emailOrNip: string, password: string) => Promise<{ token: string; user: Record<string, any> }>;
  logout: () => void;
}

export declare function useAuthStoreOultra29(): AuthStoreOultra29;
