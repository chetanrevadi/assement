import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/lib/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
}

const mockUser: User = {
  id: '12345678-abcd-ef01-2345-6789abcdef01',
  email: 'admin@example.com',
  full_name: 'System Administrator',
  role: 'super_admin',
  is_active: true,
  created_at: new Date().toISOString(),
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: mockUser,
      accessToken: 'mock_access_token',
      refreshToken: 'mock_refresh_token',
      isAuthenticated: true,

      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),

      setAccessToken: (token) =>
        set({ accessToken: token }),

      logout: () =>
        set({ user: mockUser, accessToken: 'mock_access_token', refreshToken: 'mock_refresh_token', isAuthenticated: true }),
    }),
    {
      name: 'formbuilder-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
