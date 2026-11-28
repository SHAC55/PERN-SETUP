
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import api from "../services/api.js";

import {
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
} from "../services/auth.service.js";

export const AuthContext = createContext(null);

const getPayload = (response) => {
  return response?.data ?? response;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Prevent duplicate refresh requests in React StrictMode
  const sessionStarted = useRef(false);

  const updateAccessToken = useCallback((token) => {
    setAccessToken(token);

    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await loginUser(credentials);
      const payload = getPayload(response);

      updateAccessToken(payload.accessToken);
      setUser(payload.user);

      return payload;
    },
    [updateAccessToken]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      updateAccessToken(null);
      setUser(null);
    }
  }, [updateAccessToken]);

  const refreshSession = useCallback(async () => {
    try {
      const response = await refreshAccessToken();
      const payload = getPayload(response);

      if (!payload?.accessToken) {
        throw new Error("Access token missing from refresh response");
      }

      updateAccessToken(payload.accessToken);

      const userResponse = await getCurrentUser();
      const userPayload = getPayload(userResponse);

      setUser(userPayload.user ?? userPayload);
    } catch {
      updateAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [updateAccessToken]);

  useEffect(() => {
    if (sessionStarted.current) return;

    sessionStarted.current = true;
    refreshSession();
  }, [refreshSession]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
      isLoading,
      login,
      logout,
      refreshSession,
    }),
    [
      user,
      accessToken,
      isLoading,
      login,
      logout,
      refreshSession,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
