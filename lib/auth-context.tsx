'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { useRouter } from 'next/navigation';

export interface UserOrganization {
  id: string;
  name: string;
  slug: string;
  orgType: string;
  role: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  globalRole: string;
  status: string;
  kycStatus: string;
  organizations?: UserOrganization[];
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  activeOrg: UserOrganization | null;
  setActiveOrg: (org: UserOrganization | null) => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    phoneNumber?: string;
    accountType?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasGlobalRole: (roles: string[]) => boolean;
  isSeller: boolean;
  isBuyer: boolean;
  isInspector: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeOrg, setActiveOrg] = useState<UserOrganization | null>(null);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.auth.me();
      if (res.success && res.data?.user) {
        const u = res.data.user;
        setUser(u);
        if (u.organizations && u.organizations.length > 0 && !activeOrg) {
          setActiveOrg(u.organizations[0]);
        }
      } else {
        setUser(null);
        setActiveOrg(null);
      }
    } catch {
      setUser(null);
      setActiveOrg(null);
    } finally {
      setIsLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await api.auth.login({ email, password: pass });
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        if (res.data.user.organizations?.length > 0) {
          setActiveOrg(res.data.user.organizations[0]);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    phoneNumber?: string;
    accountType?: string;
  }) => {
    setIsLoading(true);
    try {
      const res = await api.auth.register(data);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.auth.logout();
      setUser(null);
      setActiveOrg(null);
      router.push('/auth/login');
    } finally {
      setIsLoading(false);
    }
  };

  const hasGlobalRole = (roles: string[]) => {
    if (!user) return false;
    return roles.includes(user.globalRole);
  };

  const isAdmin = Boolean(
    user && ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_STAFF', 'FINANCE_STAFF', 'SUPPORT_STAFF'].includes(user.globalRole)
  );

  const isInspector = Boolean(
    user && (user.globalRole === 'INSPECTOR' || user.organizations?.some((o) => o.role === 'INSPECTOR'))
  );

  const isSeller = Boolean(
    user && (user.organizations && user.organizations.length > 0)
  );

  const isBuyer = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        activeOrg,
        setActiveOrg,
        login,
        register,
        logout,
        refreshUser,
        hasGlobalRole,
        isSeller,
        isBuyer,
        isInspector,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
