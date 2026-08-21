import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<{ success: boolean; message?: string; fieldErrors?: Record<string, string> }>;
  register: (payload: { name: string; email: string; password: string }) => Promise<{ success: boolean; message?: string; fieldErrors?: Record<string, string> }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const initAuth = async () => {
    try {
      // First attempt to verify current session with /api/v1/auth/me
      const res = await api.auth.me();
      if (res.success && res.data?.user) {
        setUser(res.data.user);
      } else {
        // Silently attempt refresh
        const refreshRes = await api.auth.refresh();
        if (refreshRes.success) {
          const userRes = await api.auth.me();
          if (userRes.success && userRes.data?.user) {
            setUser(userRes.data.user);
          }
        }
      }
    } catch (err) {
      console.error('Failed to initialize auth:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await api.auth.login(credentials);
    if (res.success && res.data?.user) {
      setUser(res.data.user);
      return { success: true };
    }
    return {
      success: false,
      message: res.message || 'Login failed',
      fieldErrors: res.fieldErrors,
    };
  };

  const register = async (payload: { name: string; email: string; password: string }) => {
    const res = await api.auth.register(payload);
    if (res.success && res.data?.user) {
      setUser(res.data.user);
      return { success: true };
    }
    return {
      success: false,
      message: res.message || 'Registration failed',
      fieldErrors: res.fieldErrors,
    };
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    const res = await api.auth.me();
    if (res.success && res.data?.user) {
      setUser(res.data.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
