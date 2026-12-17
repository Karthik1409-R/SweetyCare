import { useCallback, useEffect, useRef, useState } from "react";
import { AuthContext } from "./authContext.js";
import { authService } from "../services/authService.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const justLoggedOutRef = useRef(false);

  useEffect(() => {
    let active = true;

    authService
      .getSession()
      .then(({ user: sessionUser }) => {
        if (active) setUser(sessionUser);
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          setAuthError(
            error.response?.data?.message ||
              "Unable to verify your session. Check your connection and try again.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function signup(details) {
    const result = await authService.signup(details);
    setAuthError("");
    return result;
  }

  async function signin(credentials) {
    justLoggedOutRef.current = false;
    const result = await authService.signin(credentials);
    setUser(result.user);
    setAuthError("");
    return result;
  }

  const refreshSession = useCallback(async () => {
    try {
      const result = await authService.getSession();
      setUser(result.user);
      setAuthError("");
      return result.user;
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        return null;
      }
      throw error;
    }
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const consumeJustLoggedOut = useCallback(() => {
    if (!justLoggedOutRef.current) return false;
    justLoggedOutRef.current = false;
    return true;
  }, []);

  async function logout() {
    justLoggedOutRef.current = true;
    try {
      await authService.logout();
      setUser(null);
      setAuthError("");
    } finally {
      window.setTimeout(() => {
        justLoggedOutRef.current = false;
      }, 200);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        signup,
        signin,
        refreshSession,
        updateUser,
        consumeJustLoggedOut,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
