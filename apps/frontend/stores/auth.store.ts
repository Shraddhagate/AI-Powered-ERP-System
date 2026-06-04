import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
  tenantId: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: AuthUser) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  clearAuth: () => void;
  hydrate: () => void;
}

const setTokenCookie = (token: string) => {
  if (typeof window !== 'undefined') {
    // Set token in cookie for middleware validation
    document.cookie = `access_token=${token}; path=/; max-age=2592000`; // 30 days
    localStorage.setItem('access_token', token);
  }
};

const clearTokenCookie = () => {
  if (typeof window !== 'undefined') {
    document.cookie = 'access_token=; path=/; max-age=0';
    localStorage.removeItem('access_token');
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      setAuth: (token, user) => {
        setTokenCookie(token);
        set({ token, user, isAuthenticated: true, isLoading: false });
      },
      setLoading: (loading) => set({ isLoading: loading }),
      logout: () => {
        clearTokenCookie();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        set({ token: null, user: null, isAuthenticated: false });
      },
      clearAuth: () => {
        clearTokenCookie();
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
      },
      hydrate: () => {
        // Called after store is hydrated from localStorage
        set((state) => ({ isLoading: false }));
      },
    }),
    {
      name: 'amdox-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        state?.hydrate();
      },
    },
  ),
);
