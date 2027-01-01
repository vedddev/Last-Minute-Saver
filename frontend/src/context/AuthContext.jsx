import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = authService.getStoredUser();
    const token = authService.getToken();
    if (stored && token) {
      setUser(stored);
      authService.getProfile()
        .then(data => setUser(data.user || data))
        .catch((error) => {
          // Only log out when the server rejects the login. If it can't be
          // reached (offline, or still starting up), carry on as before.
          if ([401, 404, 422].includes(error.response?.status)) {
            authService.logout();
            setUser(null);
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user || data);
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await authService.register(name, email, password);
    return data;
  }, []);

  const refreshUser = useCallback(async () => {
    const data = await authService.getProfile();
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}