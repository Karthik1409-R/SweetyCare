import { useEffect, useState } from "react";
import { AuthContext } from "./authContext.js";
import { authService } from "../services/authService.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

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
    const result = await authService.signin(credentials);
    setUser(result.user);
    setAuthError("");
    return result;
  }

  async function logout() {
    await authService.logout();
    setUser(null);
    setAuthError("");
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, authError, signup, signin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
