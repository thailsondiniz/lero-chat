import { useCallback, useMemo, useState } from "react";
import { authAPI, errorMessage } from "../services/api";
import { clearSession, loadSession, saveSession } from "../services/session";
import { AuthContext } from "./auth";

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(loadSession);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Executa uma chamada de autenticação; retorna true se deu certo
  const run = useCallback(async (request, fallback) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      await request();
      return true;
    } catch (error) {
      setAuthError(errorMessage(error, fallback));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const start = useCallback((data) => {
    const next = { token: data.token, user: data.user };
    saveSession(next);
    setSession(next);
  }, []);

  const logout = useCallback((reason = "") => {
    clearSession();
    setSession(null);
    setAuthError(reason);
  }, []);

  const value = useMemo(
    () => ({
      session,
      authLoading,
      authError,
      setAuthError,
      logout,
      login: (email, password, status) =>
        run(async () => start((await authAPI.login(email, password, status)).data), "Erro ao fazer login."),
      joinAsGuest: (name, status) =>
        run(async () => start((await authAPI.guest(name, status)).data), "Erro ao entrar como visitante."),
      register: (name, email, password) =>
        run(() => authAPI.register(name, email, password), "Erro ao criar conta."),
    }),
    [session, authLoading, authError, logout, run, start],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
