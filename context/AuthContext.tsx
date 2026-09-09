'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';

export interface UserPermissions {
  viewLive: boolean;
  viewRecordings: boolean;
  controlAlarm: boolean;
  manageCameras: boolean;
  manageUsers: boolean;
  manageAlarms: boolean;
  viewReports: boolean;
  manageSystem: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'viewer';
  isMasterAdmin: boolean;
  permissions: UserPermissions;
  addresses?: string[];
  lastLogin?: string;
}

export const MASTER_ADMIN_EMAIL = 'gustavomacedo.consultor@gmail.com';

const DEFAULT_MASTER_ADMIN: User = {
  id: 'usr-master-001',
  name: 'Gustavo Macedo',
  email: MASTER_ADMIN_EMAIL,
  role: 'admin',
  isMasterAdmin: true,
  permissions: {
    viewLive: true,
    viewRecordings: true,
    controlAlarm: true,
    manageCameras: true,
    manageUsers: true,
    manageAlarms: true,
    viewReports: true,
    manageSystem: true,
  },
  addresses: ['Gália, SP', 'Garça, SP', 'Marília, SP'],
  lastLogin: 'Agora',
};

const DEFAULT_CLIENT_USER: User = {
  id: 'usr-client-002',
  name: 'João Silva',
  email: 'joao.silva@cliente.com.br',
  role: 'user',
  isMasterAdmin: false,
  permissions: {
    viewLive: true,
    viewRecordings: true,
    controlAlarm: false,
    manageCameras: false,
    manageUsers: false,
    manageAlarms: false,
    viewReports: false,
    manageSystem: false,
  },
  addresses: ['Gália, SP'],
  lastLogin: 'Hoje às 10:15',
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isMasterAdmin: boolean;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => void;
  switchProfile: (profile: 'master' | 'client') => void;
  hasPermission: (permission: keyof UserPermissions) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Começamos por padrão como Master Admin para o consultor, permitindo troca imediata
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedUser = localStorage.getItem('connectid_auth_user');
        if (savedUser) {
          return JSON.parse(savedUser);
        }
      } catch {
        // fallback silencioso
      }
    }
    return DEFAULT_MASTER_ADMIN;
  });
  const [loading, setLoading] = useState(false);

  const saveUserSession = (u: User | null) => {
    setUser(u);
    try {
      if (u) {
        localStorage.setItem('connectid_auth_user', JSON.stringify(u));
      } else {
        localStorage.removeItem('connectid_auth_user');
      }
    } catch {
      // ignore
    }
  };

  const login = async (email: string, password?: string) => {
    setLoading(true);
    // Simula validação com regras de negócio
    const normalized = email.toLowerCase().trim();
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (normalized === MASTER_ADMIN_EMAIL.toLowerCase()) {
      saveUserSession(DEFAULT_MASTER_ADMIN);
      setLoading(false);
      return { success: true, user: DEFAULT_MASTER_ADMIN };
    }

    if (normalized.includes('@')) {
      const regularUser: User = {
        ...DEFAULT_CLIENT_USER,
        email: normalized,
        name: normalized.split('@')[0].replace('.', ' ').replace(/^./, (c) => c.toUpperCase()),
      };
      saveUserSession(regularUser);
      setLoading(false);
      return { success: true, user: regularUser };
    }

    setLoading(false);
    return { success: false, error: 'Credenciais inválidas. Verifique o e-mail digitado.' };
  };

  const logout = () => {
    saveUserSession(null);
  };

  const switchProfile = (profile: 'master' | 'client') => {
    if (profile === 'master') {
      saveUserSession(DEFAULT_MASTER_ADMIN);
    } else {
      saveUserSession(DEFAULT_CLIENT_USER);
    }
  };

  const isMaster = !!user && (user.isMasterAdmin === true || user.email.toLowerCase().trim() === MASTER_ADMIN_EMAIL.toLowerCase());
  const isAdminUser = !!user && (user.role === 'admin' || isMaster);

  const hasPermission = (permission: keyof UserPermissions): boolean => {
    if (!user) return false;
    if (isMaster) return true;
    return user.permissions[permission] === true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: isAdminUser,
        isMasterAdmin: isMaster,
        isAuthenticated: !!user,
        login,
        logout,
        switchProfile,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
