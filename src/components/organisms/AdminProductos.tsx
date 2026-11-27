import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { useProductos } from "../../context/ProductosContext";
import { ApiError } from "../../services/api";
import { actualizarProducto, crearProducto, eliminarProducto } from "../../services/productosApi";
import { IMAGENES } from "../../data/imagenes";
import { peso } from "../../utils/formato";
import { validarProducto } from "../../utils/validaciones";
import type { DatosProducto, ErroresProducto } from "../../utils/validaciones";
import type { Categoria, Producto } from "../../types/Producto";

const VACIO: DatosProducto = { nombre: "", precio: "", stock: "", categoria: "Adulto", descripcion: "", imagen: IMAGENES[0] };

const desdeProducto = (p: Producto): DatosProducto => ({
  nombre: p.nombre, precio: String(p.precio), stock: String(p.stock),
  categoria: p.categoria, descripcion: p.descripcion, imagen: p.imagenClave,
});

/**
 * Organismo (sólo ADMIN): CRUD de productos contra la API REST.
 *  Crear → POST /productos · Editar → PUT /productos/{id} · Eliminar → DELETE /productos/{id}
 */
export default function AdminProductos() {
  const { productos, recargar } = useProductos();
  const [editandoId, setEditandoId] = useState<number | "nuevo" | null>(null);
  const [datos, setDatos] = useState<DatosProducto>(VACIO);
  const [errores, setErrores] = useState<ErroresProducto>({});
  const [aviso, setAviso] = useState<{ tipo: "success" | "danger"; texto: string } | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  const abrirNuevo = () => { setEditandoId("nuevo"); setDatos(VACIO); setErrores({}); setAviso(null); };
  const abrirEdicion = (p: Producto) => { setEditandoId(p.id); setDatos(desdeProducto(p)); setErrores({}); setAviso(null); };
  const cerrar = () => { setEditandoId(null); setErrores({}); };

  const alCambiar = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDatos({ ...datos, [e.target.name]: e.target.value });

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    const locales = validarProducto(datos);
    setErrores(locales);
    if (Object.keys(locales).length > 0) return;

    const cuerpo = {
      nombre: datos.nombre.trim(), precio: Number(datos.precio), stock: Number(datos.stock),
      categoria: datos.categoria as Categoria, descripcion: datos.descripcion.trim(), imagen: datos.imagen,
    };
    setGuardando(true);
    try {
      if (editandoId === "nuevo") await crearProducto(cuerpo);
      else if (editandoId !== null) await actualizarProducto(editandoId, cuerpo);
      await recargar();
      setAviso({ tipo: "success", texto: editandoId === "nuevo" ? "Producto creado." : "Producto actualizado." });
      cerrar();
    } catch (err) {
      if (err instanceof ApiError && err.errores) setErrores(err.errores as ErroresProducto); // validación del servidor por campo
      setAviso({ tipo: "danger", texto: err instanceof Error ? err.message : "No se pudo guardar el producto." });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: number) => {
    setConfirmandoId(null);
    try {
      await eliminarProducto(id);
      await recargar();
      setAviso({ tipo: "success", texto: "Producto eliminado." });
    } catch (err) {
      setAviso({ tipo: "danger", texto: err instanceof Error ? err.message : "No se pudo eliminar el producto." });
    }
  };

  const campo = (id: keyof DatosProducto) => ({ id, value: datos[id], error: errores[id], tocado: !!errores[id], onChange: alCambiar });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 fw-bold mb-0">Productos ({productos.length})</h2>
        <Boton onClick={abrirNuevo}>+ Nuevo producto</Boton>
      </div>

      {aviso && <div className={`alert alert-${aviso.tipo}`} role={aviso.tipo === "danger" ? "alert" : "status"}>{aviso.texto}</div>}

      {editandoId !== null && (
        <form className="card shadow-sm mb-4" onSubmit={guardar} noValidate aria-label="Formulario de producto">
          <div className="card-body p-4">
            <h3 className="h5 fw-bold mb-3">{editandoId === "nuevo" ? "Nuevo producto" : `Editar producto N° ${editandoId}`}</h3>
            <div className="row g-3">
              <div className="col-12 col-md-6"><CampoFormulario etiqueta="Nombre" {...campo("nombre")} /></div>
              <div className="col-6 col-md-3"><CampoFormulario etiqueta="Precio (CLP)" type="number" min={1} {...campo("precio")} /></div>
              <div className="col-6 col-md-3"><CampoFormulario etiqueta="Stock" type="number" min={0} {...campo("stock")} /></div>
              <div className="col-12 col-md-6">
                <label htmlFor="categoria" className="form-label fw-bold">Categoría</label>
                <select id="categoria" name="categoria" className="form-select" value={datos.categoria} onChange={alCambiar}>
                  <option value="Adulto">Adulto</option>
                  <option value="Pediátrico">Pediátrico</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="imagen" className="form-label fw-bold">Imagen</label>
                <select id="imagen" name="imagen" className="form-select" value={datos.imagen} onChange={alCambiar}>
                  {IMAGENES.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="col-12">
                <label htmlFor="descripcion" className="form-label fw-bold">Descripción</label>
                <textarea id="descripcion" name="descripcion" rows={3} value={datos.descripcion} onChange={alCambiar}
                          className={`form-control ${errores.descripcion ? "is-invalid" : ""}`} />
                <div className="invalid-feedback">{errores.descripcion}</div>
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <Boton type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
              <Boton variante="contorno" onClick={cerrar}>Cancelar</Boton>
            </div>
          </div>
        </form>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white shadow-sm">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th className="text-end">Acciones</th></tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td className="text-end">{peso(p.precio)}</td>
                <td className="text-end">{p.stock}</td>
                <td className="text-end text-nowrap">
                  {confirmandoId === p.id ? (
                    <>
                      <span className="small me-2">¿Eliminar?</span>
                      <button type="button" className="btn btn-sm btn-danger me-1" onClick={() => eliminar(p.id)}>Sí, eliminar</button>
                      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmandoId(null)}>No</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn btn-sm btn-outline-rc me-1" onClick={() => abrirEdicion(p)} aria-label={`Editar ${p.nombre}`}>Editar</button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setConfirmandoId(p.id)} aria-label={`Eliminar ${p.nombre}`}>Eliminar</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
