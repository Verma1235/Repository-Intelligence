
"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import { authService } from "@/services/auth.service";

export const AuthContext = createContext(null);

function extractUser(response) {
  // Supports common Express response formats:
  // { success: true, user: {...} }
  // { data: { user: {...} } }
  // { id: "...", name: "...", email: "..." }

  const candidate =
    response?.user ??
    response?.data?.user ??
    response?.data ??
    response;

  if (
    candidate &&
    typeof candidate === "object" &&
    typeof candidate.id === "string"
  ) {
    return candidate;
  }

  return null;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [authError, setAuthError] = useState(null);

  const isAuthenticated = Boolean(user);

  /**
   * Check the existing browser authentication cookie.
   * Used on initial application load and manual refresh.
   */
  const refreshUser = useCallback(async () => {
    setAuthError(null);

    try {
      const response = await authService.getCurrentUser();
      const currentUser = extractUser(response);

      if (!currentUser) {
        throw new Error(
          "The server returned an invalid user profile."
        );
      }

      setUser(currentUser);
      setStatus("authenticated");

      return currentUser;
    } catch (error) {
      setUser(null);
      setStatus("unauthenticated");

      // A 401 simply means that no valid session exists.
      if (error.status !== 401) {
        setAuthError(error.message);
      }

      throw error;
    }
  }, []);

  /**
   * Register and then restore the authenticated user.
   */
  const register = useCallback(
    async (credentials) => {
      setAuthError(null);

      try {
        await authService.register(credentials);
        return await refreshUser();
      } catch (error) {
        setAuthError(error.message);
        throw error;
      }
    },
    [refreshUser]
  );

  /**
   * Login and retrieve the authenticated profile.
   */
  const login = useCallback(
    async (credentials) => {
      setAuthError(null);

      try {
        await authService.login(credentials);
        return await refreshUser();
      } catch (error) {
        setUser(null);
        setStatus("unauthenticated");
        setAuthError(error.message);
        throw error;
      }
    },
    [refreshUser]
  );

  /**
   * Logout and clear frontend authentication state.
   */
  const logout = useCallback(async () => {
    setAuthError(null);

    try {
      await authService.logout();
    } catch (error) {
      setAuthError(error.message);
      throw error;
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  /**
   * Restore the session once when the provider mounts.
   */
  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      try {
        const response = await authService.getCurrentUser();
        const currentUser = extractUser(response);

        if (!currentUser) {
          throw new Error(
            "The server returned an invalid user profile."
          );
        }

        if (isMounted) {
          setUser(currentUser);
          setStatus("authenticated");
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);
          setStatus("unauthenticated");

          if (error.status !== 401) {
            setAuthError(error.message);
          }
        }
      }
    }

    initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = {
    user,
    isAuthenticated,
    isLoading: status === "loading",
    status,
    authError,
    register,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
