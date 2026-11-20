import { createContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: number;
  email: string;
  full_name: string;
  user_type: string;
}

export const DEMO_USERS: Record<string, User> = {
  'demo-fisherman': { id: 9001, email: 'fisherman@oceanix.demo', full_name: 'Demo Fisherman', user_type: 'Fisherman' },
  'demo-researcher': { id: 9002, email: 'researcher@oceanix.demo', full_name: 'Demo Researcher', user_type: 'Researcher' },
  'demo-exporter': { id: 9003, email: 'exporter@oceanix.demo', full_name: 'Demo Exporter', user_type: 'Exporter' },
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('oceanix_token');
      if (token) {
        if (DEMO_USERS[token]) {
          setUser(DEMO_USERS[token]);
        } else {
          try {
            const res = await axios.get('http://localhost:8000/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` }
            });
            setUser(res.data);
          } catch (error) {
            console.error("Token invalid", error);
            localStorage.removeItem('oceanix_token');
          }
        }
      }
      setLoading(false);
    };
    
    fetchUser();
  }, []);

  const login = async (token: string) => {
    localStorage.setItem('oceanix_token', token);
    if (DEMO_USERS[token]) {
      setUser(DEMO_USERS[token]);
    } else {
      const res = await axios.get('http://localhost:8000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(res.data);
    }
  };

  const logout = () => {
    localStorage.removeItem('oceanix_token');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
