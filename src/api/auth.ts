import axios from 'axios';

// Tu URL de la API
const API_URL = 'http://184.72.139.28:5000';

export interface User {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  phone_number: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  nombre: string;
  apellidos: string;
  email: string;
  phone_number: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
  message?: string;
}

export const authAPI = {
  async login(loginData: LoginData): Promise<AuthResponse> {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, loginData);
      return response.data;
    } catch (error: any) {
      console.error('Error logging in:', error);
      throw new Error(error.response?.data?.error || 'Error al iniciar sesión');
    }
  },

  async register(registerData: RegisterData): Promise<{ message: string; user_id: number }> {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, registerData);
      return response.data;
    } catch (error: any) {
      console.error('Error registering:', error);
      throw new Error(error.response?.data?.error || 'Error al registrar usuario');
    }
  },

  async getCurrentUser(token: string): Promise<User> {
    try {
      const response = await axios.get(`${API_URL}/users/profile`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching user:', error);
      throw new Error(error.response?.data?.error || 'Error al obtener información del usuario');
    }
  },

  async updateProfile(token: string, profileData: Partial<User>): Promise<{ message: string; user: User }> {
    try {
      const response = await axios.put(`${API_URL}/users/profile`, profileData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating profile:', error);
      throw new Error(error.response?.data?.error || 'Error al actualizar perfil');
    }
  },

  async updatePassword(token: string, currentPassword: string, newPassword: string): Promise<{ message: string }> {
    try {
      const response = await axios.put(`${API_URL}/users/profile/password`, {
        current_password: currentPassword,
        new_password: newPassword
      }, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating password:', error);
      throw new Error(error.response?.data?.error || 'Error al actualizar contraseña');
    }
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Método para verificar si el token es válido
  async verifyToken(token: string): Promise<boolean> {
    try {
      await axios.get(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return true;
    } catch (error) {
      return false;
    }
  }
};

// Interceptor para agregar el token a las peticiones
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado
      authAPI.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);