import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { authService } from '../services/api';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  register: (name: string, email: string, password: string, skinType?: string, sensitivity?: string) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  loginDemo: (asAdmin?: boolean) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return authService.getCurrentUser();
  });
  const [loading, setLoading] = useState(false);

  // Keep state in sync with persistent storage
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await authService.login(email, password);
      if (res.success && res.user) {
        setCurrentUser({ ...res.user });
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    name: string, 
    email: string, 
    password: string, 
    skinType = 'Combination', 
    sensitivity = 'Low'
  ) => {
    setLoading(true);
    try {
      const res = await authService.register(name, email, password, skinType, sensitivity);
      if (res.success && res.user) {
        setCurrentUser({ ...res.user });
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = (asAdmin = false) => {
    const user = authService.loginDemoUser(asAdmin);
    setCurrentUser({ ...user });
  };

  const logout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    const updated = authService.updateProfile(data);
    setCurrentUser({ ...updated });
  };

  const value: AuthContextType = {
    currentUser,
    isAuthenticated: currentUser !== null,
    isAdmin: currentUser?.role === 'admin',
    loading,
    login,
    register,
    loginDemo,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
