import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState({ premium: false, active: null, request: null });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get('/auth/me');
      setUser(data.user ?? null);
      setSubscription(data.subscription ?? { premium: false, active: null, request: null });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (credentials) => {
    const data = await api.post('/auth/login', credentials);
    setUser(data.user);
    setSubscription(data.subscription);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.post('/auth/register', payload);
    setUser(data.user);
    setSubscription(data.subscription);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setSubscription({ premium: false, active: null, request: null });
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const data = await api.patch('/me/profile', payload);
    setUser(data.user);
    return data.user;
  }, []);

  const applySubscription = useCallback((next) => {
    setSubscription(next ?? { premium: false, active: null, request: null });
  }, []);

  const value = useMemo(
    () => ({
      user,
      subscription,
      premium: Boolean(subscription?.premium),
      loading,
      login,
      register,
      logout,
      refresh,
      updateProfile,
      applySubscription,
    }),
    [user, subscription, loading, login, register, logout, refresh, updateProfile, applySubscription],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return context;
}
