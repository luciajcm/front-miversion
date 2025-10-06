import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/auth';
import type { User, LoginData, RegisterData } from '../api/auth';
interface AuthContextType {
  currentUser: User | null;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<{ message: string; user_id: number }>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
  updateUserProfile: (profileData: Partial<User>) => Promise<void>;
  updateUserPassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      if (token && userData) {
        try {
          // Verificar si el token es válido
          const isValid = await authAPI.verifyToken(token);
          
          if (isValid) {
            const user = JSON.parse(userData);
            setCurrentUser(user);
            setIsAuthenticated(true);
            
            // Actualizar datos del usuario desde el backend
            try {
              const freshUser = await authAPI.getCurrentUser(token);
              setCurrentUser(freshUser);
              localStorage.setItem('user', JSON.stringify(freshUser));
            } catch (error) {
              console.log('No se pudo actualizar la información del usuario');
            }
          } else {
            // Token inválido, hacer logout
            authAPI.logout();
          }
        } catch (error) {
          console.error('Error verifying token:', error);
          authAPI.logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (loginData: LoginData) => {
    try {
      setLoading(true);
      const response = await authAPI.login(loginData);
      
      if (response.access_token && response.user) {
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        setCurrentUser(response.user);
        setIsAuthenticated(true);
      } else {
        throw new Error('Respuesta inválida del servidor');
      }
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData: RegisterData) => {
    try {
      setLoading(true);
      const response = await authAPI.register(registerData);
      return response;
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (profileData: Partial<User>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación');

      const response = await authAPI.updateProfile(token, profileData);
      setCurrentUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
    } catch (error: any) {
      throw error;
    }
  };

  const updateUserPassword = async (currentPassword: string, newPassword: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación');

      await authAPI.updatePassword(token, currentPassword, newPassword);
    } catch (error: any) {
      throw error;
    }
  };

  const logout = () => {
    authAPI.logout();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    currentUser,
    login,
    register,
    logout,
    loading,
    isAuthenticated,
    updateUserProfile,
    updateUserPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};