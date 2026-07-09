import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  username: string;
  email: string;
  defaultMode: 'backtesting' | 'live';
  riskTolerance: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  tradingMode: 'backtesting' | 'live';
  setTradingMode: (mode: 'backtesting' | 'live') => void;
  login: (token: string, user: User) => void;
  registerUser: (token: string, user: User) => void;
  logout: () => void;
  updateUserLocal: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [tradingMode, setTradingMode] = useState<'backtesting' | 'live'>('backtesting');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setTradingMode(parsedUser.defaultMode || 'backtesting');
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = (newToken: string, loggedUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(loggedUser));
    setToken(newToken);
    setUser(loggedUser);
    setTradingMode(loggedUser.defaultMode || 'backtesting');
  };

  const registerUser = (newToken: string, registeredUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(registeredUser));
    setToken(newToken);
    setUser(registeredUser);
    setTradingMode(registeredUser.defaultMode || 'backtesting');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateUserLocal = (updatedUser: Partial<User>) => {
    if (user) {
      const nextUser = { ...user, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(nextUser));
      setUser(nextUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        tradingMode,
        setTradingMode,
        login,
        registerUser,
        logout,
        updateUserLocal,
      }}
    >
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
