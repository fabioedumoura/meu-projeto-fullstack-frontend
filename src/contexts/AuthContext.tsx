import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api, { setAuthToken } from '../services/api';

interface User {
  id: number;
  email: string;
}

interface AuthContextData {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  // Restaurar token do localStorage ao inicializar
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      setAuthToken(token);
    }
  }, []);

  const storeTokens = (accessToken: string, refreshToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setAuthToken(accessToken);
  };

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, refreshToken } = res.data;
    storeTokens(accessToken, refreshToken);

    // Decodifica o JWT para obter os dados do usuário
    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      const userData: User = {
        id: parseInt(payload.nameid),  // Claim "nameid" do C#
        email: payload.email
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Erro ao decodificar token', error);
      // Se falhar, faz logout ou limpa os dados
      localStorage.clear();
      setAuthToken(null);
      setUser(null);
      throw new Error('Token inválido');
    }
  };

  const register = async (email: string, password: string) => {
    await api.post('/auth/register', { email, password });
  };

  const refreshToken = async () => {
    const refresh = localStorage.getItem('refreshToken');
    if (!refresh) throw new Error('No refresh token');
    const res = await api.post('/auth/refresh', { refreshToken: refresh });
    const { accessToken, refreshToken: newRefreshToken } = res.data;
    storeTokens(accessToken, newRefreshToken);

    // Atualiza o usuário com os dados do novo token
    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      const userData: User = {
        id: parseInt(payload.nameid),
        email: payload.email
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Erro ao decodificar token no refresh', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.clear();
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
};