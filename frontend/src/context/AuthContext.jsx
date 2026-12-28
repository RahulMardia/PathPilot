import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../api/client.js';
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../api/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState('');

  const handleUnauthorized = useCallback((error) => {
    setUser(null);
    if (error?.code === 'TOKEN_EXPIRED') {
      setAuthMessage('Your session has expired. Please log in again.');
    } else {
      setAuthMessage('Please log in to continue.');
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreSession() {
      try {
        const currentUser = await fetchCurrentUser(controller.signal);
        setUser(currentUser);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setUser(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => controller.abort();
  }, []);

  const clearAuthMessage = useCallback(() => {
    setAuthMessage('');
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await loginRequest(credentials);
    setUser(loggedInUser);
    setAuthMessage('');
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const newUser = await registerRequest(payload);
    setUser(newUser);
    setAuthMessage('');
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      setAuthMessage('');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authMessage,
        clearAuthMessage,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
