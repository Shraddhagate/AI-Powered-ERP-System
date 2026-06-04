import { useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/lib/api';

export function useAuth() {
  const { user, token, isAuthenticated, isLoading, setAuth, logout, clearAuth } = useAuthStore();

  const handleLogout = useCallback(async () => {
    logout();
  }, [logout]);

  const hasRole = useCallback(
    (roles: ('ADMIN' | 'MANAGER' | 'EMPLOYEE')[]) => {
      return user ? roles.includes(user.role) : false;
    },
    [user],
  );

  const hasPermission = useCallback(
    (requiredRole: 'ADMIN' | 'MANAGER' | 'EMPLOYEE') => {
      if (!user) return false;

      const roleHierarchy: Record<'ADMIN' | 'MANAGER' | 'EMPLOYEE', number> = {
        ADMIN: 3,
        MANAGER: 2,
        EMPLOYEE: 1,
      };

      return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
    },
    [user],
  );

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    logout: handleLogout,
    hasRole,
    hasPermission,
  };
}
