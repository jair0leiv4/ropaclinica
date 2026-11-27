import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, afterEach, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { ProductosProvider } from "../context/ProductosContext";
import { CarritoProvider } from "../context/CarritoContext";
import TarjetaProducto from "../components/molecules/TarjetaProducto";
import { guardarSesionPrevia, instalarApiFalsa } from "./apiFalsa";
import type { ApiFalso } from "./apiFalsa";
import { renderEn } from "./utilidades";

let api: ApiFalso;
beforeEach(() => { api = instalarApiFalsa(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("TarjetaProducto (props)", () => {
  it("muestra los datos del producto recibido y enlaza a su ruta dinámica", async () => {
    render(
      <MemoryRouter>
        <AuthProvider><ProductosProvider><CarritoProvider>
          <TarjetaProducto producto={{ id: 3, nombre: "Cobertor hospitalario", precio: 15990, categoria: "Adulto", stock: 20,
            descripcion: "d", imagen: "/img/cobertor-adulto.svg", imagenClave: "cobertor-adulto" }} />
        </CarritoProvider></ProductosProvider></AuthProvider>
      </MemoryRouter>
    );
    await act(async () => {}); // deja terminar la carga inicial del catálogo
    expect(screen.getByText("Cobertor hospitalario")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver detalle$/i })).toHaveAttribute("href", "/productos/3");
  });
});

describe("Integración con la API: catálogo", () => {
  it("el catálogo se carga desde GET /productos y muestra los 10 productos con el mismo componente", async () => {
    renderEn("/productos");
    expect(await screen.findAllByRole("heading", { level: 3 })).toHaveLength(10);
    expect(api.llamadas.some((l) => l.metodo === "GET" && l.ruta === "/productos")).toBe(true);
  });
  it("la ruta dinámica /productos/:id muestra el producto de la URL", async () => {
    renderEn("/productos/5");
    expect(await screen.findByRole("heading", { level: 1, name: "Camisa de paciente" })).toBeInTheDocument();
  });
  it("un id inexistente muestra 'Producto no encontrado'", async () => {
    renderEn("/productos/999");
    expect(await screen.findByText(/Producto no encontrado/i)).toBeInTheDocument();
  });
  it("una ruta desconocida muestra 404", async () => {
    renderEn("/xyz");
    await act(async () => {});
    expect(screen.getByText("404")).toBeInTheDocument();
  });
  it("si el backend está caído muestra el error y permite reintentar", async () => {
    api.caida = true;
    const user = userEvent.setup();
    renderEn("/productos");
    expect(await screen.findByText(/No se pudo conectar con el servidor/i)).toBeInTheDocument();
    api.caida = false;
    await user.click(screen.getByRole("button", { name: /reintentar/i }));
    expect(await screen.findAllByRole("heading", { level: 3 })).toHaveLength(10);
  });
});

describe("Carrito (estado)", () => {
  it("añadir un producto actualiza el contador y el total", async () => {
    const user = userEvent.setup();
    renderEn("/productos/2");
    await user.click(await screen.findByRole("button", { name: /añadir al carrito/i }));
    expect(screen.getByTestId("contador")).toHaveTextContent("1");
    await user.click(screen.getByRole("link", { name: /carrito/i }));
    expect(screen.getByTestId("total")).toHaveTextContent("$7.990");
  });
  it("el cupón DUOC10 aplica 10% de descuento", async () => {
    const user = userEvent.setup();
    renderEn("/productos/2");
    await user.click(await screen.findByRole("button", { name: /añadir al carrito/i }));
    await user.click(screen.getByRole("link", { name: /carrito/i }));
    await user.type(screen.getByLabelText(/cupón de descuento/i), "duoc10");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(screen.getByTestId("total")).toHaveTextContent("$7.191");
  });
});

describe("Confirmación del pedido (POST /pedidos)", () => {
  const llegarAlCarrito = async (rol?: "CLIENTE") => {
    if (rol) guardarSesionPrevia(rol);
    const user = userEvent.setup();
    renderEn("/productos/1");
    await user.click(await screen.findByRole("button", { name: /añadir al carrito/i }));
    await user.click(screen.getByRole("link", { name: /carrito/i }));
    return user;
  };

  it("sin sesión pide iniciar sesión y no muestra el formulario de pedido", async () => {
    await llegarAlCarrito();
    expect(screen.getByText(/inicia sesión para confirmar tu pedido/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /confirmar y pagar/i })).not.toBeInTheDocument();
  });

  it("con sesión precarga nombre y correo (sólo lectura) y valida la dirección", async () => {
    const user = await llegarAlCarrito("CLIENTE");
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Cliente Demo");
    expect(screen.getByLabelText("Correo")).toHaveAttribute("readonly");
    await user.click(screen.getByRole("button", { name: /confirmar y pagar/i }));
    expect(screen.getByText(/dirección de despacho es obligatorio/i)).toBeInTheDocument();
    expect(api.llamadas.some((l) => l.ruta === "/pedidos" && l.metodo === "POST")).toBe(false);
  });

  it("envía el pedido a la API con el token, confirma y vacía el carrito", async () => {
    const user = await llegarAlCarrito("CLIENTE");
    await user.type(screen.getByLabelText("Dirección de despacho"), "Av. Siempre Viva 742");
    await user.click(screen.getByRole("button", { name: /confirmar y pagar/i }));

    expect(await screen.findByText(/gracias por tu compra/i)).toBeInTheDocument();
    expect(screen.getByTestId("contador")).toHaveTextContent("0");

    const llamada = api.llamadas.find((l) => l.ruta === "/pedidos" && l.metodo === "POST")!;
    expect(llamada.autorizacion).toBe("Bearer token-cliente");
    expect(llamada.cuerpo).toEqual({ direccion: "Av. Siempre Viva 742", cupon: null, items: [{ productoId: 1, cantidad: 1 }] });
    expect(api.productos.find((p) => p.id === 1)!.stock).toBe(39); // el "servidor" descontó el stock
  });

  it("si hay cupón aplicado lo envía y el servidor calcula el total", async () => {
    const user = await llegarAlCarrito("CLIENTE");
    await user.type(screen.getByLabelText(/cupón de descuento/i), "DUOC10");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    await user.type(screen.getByLabelText("Dirección de despacho"), "Av. Siempre Viva 742");
    await user.click(screen.getByRole("button", { name: /confirmar y pagar/i }));
    await screen.findByText(/gracias por tu compra/i);
    expect(api.llamadas.find((l) => l.ruta === "/pedidos")!.cuerpo).toMatchObject({ cupon: "DUOC10" });
    expect(api.pedidos[0].total).toBe(8991);
  });

  it("si el servidor rechaza el pedido (409) muestra el mensaje y conserva el carrito", async () => {
    api.errorPedido = { status: 409, mensaje: 'Stock insuficiente de "Sábana clínica con elástico": quedan 0 unidades' };
    const user = await llegarAlCarrito("CLIENTE");
    await user.type(screen.getByLabelText("Dirección de despacho"), "Av. Siempre Viva 742");
    await user.click(screen.getByRole("button", { name: /confirmar y pagar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/stock insuficiente/i);
    expect(screen.getByTestId("contador")).toHaveTextContent("1");
    expect(screen.queryByText(/gracias por tu compra/i)).not.toBeInTheDocument();
  });
});
