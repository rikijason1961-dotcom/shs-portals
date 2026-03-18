import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthState, UserRole } from '../types';
import { AuthService } from '../services/authService';

interface AuthContextType extends AuthState {
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    token: null,
  });

  // Persist auth state (simulate session)
  useEffect(() => {
    const storedUser = localStorage.getItem('umu_user');
    if (storedUser) {
      setState({
        user: JSON.parse(storedUser),
        isAuthenticated: true,
        token: 'mock-jwt-token',
      });
    }
  }, []);

  const login = async (email: string, password?: string) => {
    try {
      const user = await AuthService.login(email, password);
      localStorage.setItem('umu_user', JSON.stringify(user));
      setState({
        user,
        isAuthenticated: true,
        token: 'mock-jwt-token',
      });
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('umu_user');
    setState({
      user: null,
      isAuthenticated: false,
      token: null,
    });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};