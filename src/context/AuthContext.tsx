import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Sesion } from "../types/Api";
import { guardarSesion, borrarSesion, leerSesion } from "../services/sesion";
import { registrarManejador401 } from "../services/api";
import { iniciarSesion, registrarCuenta, verificarSesion } from "../services/authApi";

interface AuthContextoValor {
  /** Sesión activa (null = visitante). */
  sesion: Sesion | null;
  estaAutenticado: boolean;
  esAdmin: boolean;
  login: (correo: string, password: string) => Promise<void>;
  registrar: (nombre: string, correo: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextoValor | null>(null);

/**
 * Gestión de sesión en el frontend:
 *  - El JWT y los datos del usuario se guardan en localStorage, así la sesión sobrevive a recargas de página.
 *  - Al iniciar la app se restaura la sesión y se valida el token contra el backend (/auth/me).
 *  - La sesión se cierra sola cuando el token vence o cuando el backend responde 401.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion());

  const logout = useCallback(() => {
    borrarSesion();
    setSesion(null);
  }, []);

  const iniciar = useCallback((s: Sesion) => {
    guardarSesion(s);
    setSesion(s);
  }, []);

  const login = useCallback(async (correo: string, password: string) => iniciar(await iniciarSesion(correo, password)), [iniciar]);
  const registrar = useCallback(
    async (nombre: string, correo: string, password: string) => iniciar(await registrarCuenta(nombre, correo, password)),
    [iniciar]
  );

  // Si el backend rechaza el token (401), se cierra la sesión.
  useEffect(() => {
    registrarManejador401(logout);
    return () => registrarManejador401(null);
  }, [logout]);

  // Al restaurar una sesión guardada, se confirma con el servidor que el token siga siendo válido.
  // Un 401 dispara logout (vía manejador); un error de red NO cierra la sesión.
  useEffect(() => {
    if (leerSesion()) void verificarSesion().catch(() => undefined);
  }, []);

  // Cierre automático cuando el token llegue a su vencimiento.
  const expiraEn = sesion?.expiraEn;
  useEffect(() => {
    if (!expiraEn) return;
    const restante = expiraEn - Date.now();
    if (restante <= 0) {
      logout();
      return;
    }
    const t = setTimeout(logout, Math.min(restante, 2_147_000_000));
    return () => clearTimeout(t);
  }, [expiraEn, logout]);

  const valor = useMemo<AuthContextoValor>(
    () => ({ sesion, estaAutenticado: sesion !== null, esAdmin: sesion?.rol === "ADMIN", login, registrar, logout }),
    [sesion, login, registrar, logout]
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextoValor {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
