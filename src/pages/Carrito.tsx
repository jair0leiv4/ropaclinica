import { useState } from "react";
import { Link } from "react-router-dom";
import { CUPON_VALIDO, useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";
import { useProductos } from "../context/ProductosContext";
import { crearPedido } from "../services/pedidosApi";
import ListaCarrito from "../components/organisms/ListaCarrito";
import ResumenCarrito from "../components/organisms/ResumenCarrito";
import FormularioPedido from "../components/organisms/FormularioPedido";
import TituloSeccion from "../components/molecules/TituloSeccion";
import Boton from "../components/atoms/Boton";
import { peso } from "../utils/formato";
import type { DatosPedido } from "../utils/validaciones";
import type { PedidoRespuesta } from "../types/Api";

/** Página: carrito + confirmación del pedido contra la API (requiere sesión iniciada). */
export default function Carrito() {
  const { items, vaciar, cuponAplicado } = useCarrito();
  const { sesion } = useAuth();
  const { recargar } = useProductos();
  const [pedido, setPedido] = useState<PedidoRespuesta | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [errorPedido, setErrorPedido] = useState<string | null>(null);

  const confirmar = async (datos: DatosPedido) => {
    setEnviando(true);
    setErrorPedido(null);
    try {
      // El servidor recalcula precios, stock y descuento: el frontend sólo envía qué compra y adónde.
      const creado = await crearPedido({
        direccion: datos.direccion.trim(),
        cupon: cuponAplicado ? CUPON_VALIDO : null,
        items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })),
      });
      setPedido(creado);
      vaciar();
      await recargar(); // el stock cambió en el servidor
    } catch (e) {
      setErrorPedido(e instanceof Error ? e.message : "No se pudo confirmar el pedido.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="container py-5">
      <TituloSeccion texto="Mi carrito de compras" nivel={1} />

      {pedido ? (
        <div className="alert alert-success text-center" role="status">
          ¡Gracias por tu compra! Pedido N° <strong>{pedido.id}</strong> por <strong>{peso(pedido.total)}</strong>. Confirmamos tu pedido a{" "}
          <strong>{pedido.clienteCorreo}</strong>.{" "}
          <Boton to="/mis-pedidos" variante="contorno" className="ms-2">Ver mis pedidos</Boton>
        </div>
      ) : items.length === 0 ? (
        <p className="text-center">
          Tu carrito está vacío. <Boton to="/productos" variante="contorno" className="ms-2">Ver productos</Boton>
        </p>
      ) : (
        <div className="row g-4 justify-content-center">
          <div className="col-12 col-lg-7"><ListaCarrito /><ResumenCarrito /></div>
          <div className="col-12 col-lg-5">
            {errorPedido && <div className="alert alert-danger" role="alert">{errorPedido}</div>}
            {sesion ? (
              <FormularioPedido onConfirmar={confirmar} enviando={enviando} bloquearContacto
                                datosIniciales={{ nombre: sesion.nombre, correo: sesion.correo }} />
            ) : (
              <div className="card shadow-sm formulario-pedido mx-auto">
                <div className="card-body p-4 text-center">
                  <h2 className="h5 fw-bold">Inicia sesión para confirmar tu pedido</h2>
                  <p className="text-secondary">Tu carrito se mantiene mientras ingresas.</p>
                  <Link to="/login" state={{ desde: "/carrito" }} className="btn btn-rc me-2">Ingresar</Link>
                  <Link to="/registro" state={{ desde: "/carrito" }} className="btn btn-outline-rc">Crear cuenta</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
