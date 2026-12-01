import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [owned, setOwned] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) { setLoading(false); return; }
    try {
      const data = await api('/me');
      setUser(data.user);
      setOwned(data.owned);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    setToken(data.token);
    await refresh();
  };

  const signup = async (form) => {
    const data = await api('/auth/signup', { method: 'POST', body: form });
    setToken(data.token);
    await refresh();
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setOwned([]);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, owned, setOwned, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
