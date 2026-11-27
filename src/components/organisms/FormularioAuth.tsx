import { useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { useAuth } from "../../context/AuthContext";
import { validarCuenta } from "../../utils/validaciones";
import type { CampoCuenta, ModoCuenta } from "../../utils/validaciones";

interface FormularioAuthProps {
  modo: ModoCuenta;
}

type Datos = Record<CampoCuenta, string>;
const VACIO: Datos = { nombre: "", correo: "", password: "" };

/** Organismo: formulario de inicio de sesión / registro con validación en tiempo real. */
export default function FormularioAuth({ modo }: FormularioAuthProps) {
  const { login, registrar } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? "/";

  const [datos, setDatos] = useState<Datos>(VACIO);
  const [tocados, setTocados] = useState<Record<CampoCuenta, boolean>>({ nombre: false, correo: false, password: false });
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const campos: CampoCuenta[] = modo === "registro" ? ["nombre", "correo", "password"] : ["correo", "password"];
  const nombreDe = (e: ChangeEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>) => e.target.name as CampoCuenta;

  const alCambiar = (e: ChangeEvent<HTMLInputElement>) => {
    setDatos({ ...datos, [nombreDe(e)]: e.target.value });
    setTocados({ ...tocados, [nombreDe(e)]: true });
  };
  const alSalir = (e: FocusEvent<HTMLInputElement>) => setTocados({ ...tocados, [nombreDe(e)]: true });

  const alEnviar = async (e: FormEvent) => {
    e.preventDefault();
    setTocados({ nombre: true, correo: true, password: true });
    if (campos.some((c) => validarCuenta(c, datos[c], modo))) return;
    setEnviando(true);
    setErrorServidor(null);
    try {
      if (modo === "login") await login(datos.correo.trim(), datos.password);
      else await registrar(datos.nombre.trim(), datos.correo.trim(), datos.password);
      navegar(destino, { replace: true });
    } catch (err) {
      setErrorServidor(err instanceof Error ? err.message : "No se pudo completar la operación.");
      setEnviando(false);
    }
  };

  const props = (c: CampoCuenta) => ({
    value: datos[c],
    error: validarCuenta(c, datos[c], modo),
    tocado: tocados[c],
    onChange: alCambiar,
    onBlur: alSalir,
  });

  return (
    <section className="card shadow-sm formulario-pedido mx-auto">
      <div className="card-body p-4">
        <form onSubmit={alEnviar} noValidate>
          {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
          {modo === "registro" && <CampoFormulario id="nombre" etiqueta="Nombre completo" autoComplete="name" {...props("nombre")} />}
          <CampoFormulario id="correo" etiqueta="Correo" type="email" placeholder="nombre@duoc.cl" autoComplete="email" {...props("correo")} />
          <CampoFormulario id="password" etiqueta="Contraseña" type="password"
                           autoComplete={modo === "login" ? "current-password" : "new-password"} {...props("password")} />
          <Boton type="submit" ancho disabled={enviando}>
            {enviando ? "Enviando…" : modo === "login" ? "Ingresar" : "Crear cuenta"}
          </Boton>
        </form>
        <p className="text-center small mt-3 mb-0">
          {modo === "login"
            ? <>¿No tienes cuenta? <Link to="/registro" state={ubicacion.state}>Regístrate</Link></>
            : <>¿Ya tienes cuenta? <Link to="/login" state={ubicacion.state}>Inicia sesión</Link></>}
        </p>
      </div>
    </section>
  );
}
