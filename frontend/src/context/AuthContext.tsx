import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { authService, AuthResult, RegisterResult, SESSION_EXPIRED_EVENT } from '../services/api';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthResult>;
  googleLogin: (credential: string, rememberMe?: boolean) => Promise<AuthResult>;
  register: (name: string, email: string, password: string, skinType?: string, sensitivity?: string) => Promise<RegisterResult>;
  logout: () => void;
  // Saves to the database. Resolves with success:false and an error message if the server refused.
  updateProfile: (data: Partial<UserProfile>) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return authService.getCurrentUser();
  });
  const [loading, setLoading] = useState(false);

  // On app start: ask the server whether the saved login is still valid (and refresh the profile).
  useEffect(() => {
    let cancelled = false;
    if (authService.getCurrentUser()) {
      authService.refreshCurrentUser().then((user) => {
        if (!cancelled) setCurrentUser(user ? { ...user } : null);
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  // The server rejected our token (expired, account deactivated...): go back to signed-out state.
  useEffect(() => {
    const onSessionExpired = () => setCurrentUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  const login = async (email: string, password: string, rememberMe = true) => {
    setLoading(true);
    try {
      const res = await authService.login(email, password, rememberMe);
      if (res.success && res.user) {
        setCurrentUser({ ...res.user });
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (credential: string, rememberMe = true) => {
    setLoading(true);
    try {
      const res = await authService.googleLogin(credential, rememberMe);
      if (res.success && res.user) setCurrentUser({ ...res.user });
      return res;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    name: string, 
    email: string, 
    password: string, 
    skinType = 'Not sure', 
    sensitivity = 'Unsure'
  ) => {
    setLoading(true);
    try {
      const res = await authService.register(name, email, password, skinType, sensitivity);
      // With email verification on there is no user yet, so nobody is signed in here.
      if (res.success && res.user) {
        setCurrentUser({ ...res.user });
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    const res = await authService.updateProfile(data);
    if (res.success && res.user) {
      setCurrentUser({ ...res.user });
    }
    return res;
  };

  const value: AuthContextType = {
    currentUser,
    isAuthenticated: currentUser !== null,
    isAdmin: currentUser?.role === 'admin',
    loading,
    login,
    googleLogin,
    register,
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
