import { peticion } from "./api";
import type { Sesion } from "../types/Api";

export const iniciarSesion = (correo: string, password: string) =>
  peticion<Sesion>("/auth/login", { metodo: "POST", cuerpo: { correo, password } });

export const registrarCuenta = (nombre: string, correo: string, password: string) =>
  peticion<Sesion>("/auth/registro", { metodo: "POST", cuerpo: { nombre, correo, password } });

/** Valida con el servidor que el token guardado siga siendo válido. */
export const verificarSesion = () =>
  peticion<{ id: number; nombre: string; correo: string; rol: string }>("/auth/me", { auth: true });
