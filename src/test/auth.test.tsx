import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, vi } from "vitest";
import { guardarSesionPrevia, instalarApiFalsa } from "./apiFalsa";
import type { ApiFalso } from "./apiFalsa";
import { renderEn } from "./utilidades";

let api: ApiFalso;
beforeEach(() => { api = instalarApiFalsa(); });
afterEach(() => { vi.unstubAllGlobals(); });

const iniciarSesionPorFormulario = async (correo = "cliente@duoc.cl", password = "Cliente123") => {
  const user = userEvent.setup();
  renderEn("/login");
  await user.type(screen.getByLabelText("Correo"), correo);
  await user.type(screen.getByLabelText("Contraseña"), password);
  await user.click(screen.getByRole("button", { name: "Ingresar" }));
  return user;
};

describe("Inicio de sesión y registro", () => {
  it("login correcto: guarda la sesión, muestra el usuario y vuelve al inicio", async () => {
    await iniciarSesionPorFormulario();
    expect(await screen.findByTestId("usuario")).toHaveTextContent("Hola, Cliente");
    expect(JSON.parse(localStorage.getItem("sesion")!).token).toBe("token-cliente");
    expect(screen.getByRole("link", { name: /mis pedidos/i })).toBeInTheDocument();
  });

  it("login con credenciales incorrectas muestra el mensaje del servidor y no guarda sesión", async () => {
    await iniciarSesionPorFormulario("cliente@duoc.cl", "incorrecta");
    expect(await screen.findByRole("alert")).toHaveTextContent(/correo o contraseña incorrectos/i);
    expect(localStorage.getItem("sesion")).toBeNull();
  });

  it("el formulario valida campos vacíos sin llamar a la API", async () => {
    const user = userEvent.setup();
    renderEn("/login");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.getByText(/el campo correo es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/la contraseña es obligatoria/i)).toBeInTheDocument();
    expect(api.llamadas.some((l) => l.ruta === "/auth/login")).toBe(false);
  });

  it("el registro valida dominio y largo de contraseña en tiempo real", async () => {
    const user = userEvent.setup();
    renderEn("/registro");
    await user.type(screen.getByLabelText("Correo"), "jairo@hotmail.com");
    await user.type(screen.getByLabelText("Contraseña"), "123");
    expect(screen.getByText(/Usa un correo @duoc.cl/i)).toBeInTheDocument();
    expect(screen.getByText(/al menos 6 caracteres/i)).toBeInTheDocument();
  });

  it("el registro crea la cuenta y deja la sesión iniciada", async () => {
    const user = userEvent.setup();
    renderEn("/registro");
    await user.type(screen.getByLabelText("Nombre completo"), "Jairo Leiva");
    await user.type(screen.getByLabelText("Correo"), "jairo@duoc.cl");
    await user.type(screen.getByLabelText("Contraseña"), "secreta1");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByTestId("usuario")).toHaveTextContent("Hola, Jairo");
  });

  it("registro con un correo ya usado muestra el error 409 del servidor", async () => {
    const user = userEvent.setup();
    renderEn("/registro");
    await user.type(screen.getByLabelText("Nombre completo"), "Otro Cliente");
    await user.type(screen.getByLabelText("Correo"), "cliente@duoc.cl");
    await user.type(screen.getByLabelText("Contraseña"), "secreta1");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/ya existe una cuenta/i);
  });
});

describe("Gestión de sesión en el frontend", () => {
  it("la sesión persiste tras recargar la página (se restaura desde localStorage)", async () => {
    await iniciarSesionPorFormulario();
    await screen.findByTestId("usuario");
    cleanup(); // simula cerrar/recargar la pestaña: se desmonta toda la app (localStorage se conserva)
    renderEn("/");
    expect(await screen.findByTestId("usuario")).toHaveTextContent("Hola, Cliente");
  });

  it("al restaurar la sesión se valida el token con GET /auth/me enviando el Bearer", async () => {
    guardarSesionPrevia("CLIENTE");
    renderEn("/");
    await waitFor(() => expect(api.llamadas.some((l) => l.ruta === "/auth/me" && l.autorizacion === "Bearer token-cliente")).toBe(true));
  });

  it("una sesión con el token vencido se descarta", () => {
    guardarSesionPrevia("CLIENTE", Date.now() - 1000);
    renderEn("/");
    expect(screen.queryByTestId("usuario")).not.toBeInTheDocument();
    expect(localStorage.getItem("sesion")).toBeNull();
  });

  it("si el servidor rechaza el token (401) se cierra la sesión automáticamente", async () => {
    localStorage.setItem("sesion", JSON.stringify({ token: "token-invalido", id: 9, nombre: "Fulano Tal", correo: "f@duoc.cl", rol: "CLIENTE", expiraEn: Date.now() + 3_600_000 }));
    renderEn("/");
    await waitFor(() => expect(screen.queryByTestId("usuario")).not.toBeInTheDocument());
    expect(localStorage.getItem("sesion")).toBeNull();
  });

  it("'Salir' cierra la sesión y borra el token guardado", async () => {
    guardarSesionPrevia("CLIENTE");
    const user = userEvent.setup();
    renderEn("/");
    await user.click(await screen.findByRole("button", { name: "Salir" }));
    expect(screen.queryByTestId("usuario")).not.toBeInTheDocument();
    expect(localStorage.getItem("sesion")).toBeNull();
    expect(screen.getByRole("link", { name: "Ingresar" })).toBeInTheDocument();
  });
});

describe("Rutas protegidas por sesión y rol", () => {
  it("/mis-pedidos sin sesión redirige al login", () => {
    renderEn("/mis-pedidos");
    expect(screen.getByRole("heading", { level: 1, name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("/admin con rol CLIENTE muestra 403", () => {
    guardarSesionPrevia("CLIENTE");
    renderEn("/admin");
    expect(screen.getByText("403")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /administración/i })).not.toBeInTheDocument();
  });

  it("/mis-pedidos con sesión lista los pedidos del usuario desde la API", async () => {
    guardarSesionPrevia("CLIENTE");
    api.pedidos.push({ id: 7, fecha: new Date().toISOString(), clienteNombre: "Cliente Demo", clienteCorreo: "cliente@duoc.cl",
      direccion: "Calle 1", cupon: null, subtotal: 7990, descuento: 0, total: 7990,
      items: [{ productoId: 2, nombre: "Sábana clínica lisa", cantidad: 1, precioUnitario: 7990 }] });
    renderEn("/mis-pedidos");
    expect(await screen.findByText(/Pedido N° 7/)).toBeInTheDocument();
  });
});

describe("Panel de administración (CRUD de productos)", () => {
  it("el ADMIN ve el panel con los productos de la API", async () => {
    guardarSesionPrevia("ADMIN");
    renderEn("/admin");
    expect(await screen.findByRole("heading", { level: 1, name: /panel de administración/i })).toBeInTheDocument();
    expect(await screen.findByText("Camisa de paciente")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /administración/i })).toBeInTheDocument();
  });

  it("crear un producto envía POST /productos con el token de ADMIN y refresca la tabla", async () => {
    guardarSesionPrevia("ADMIN");
    const user = userEvent.setup();
    renderEn("/admin");
    await screen.findByText("Camisa de paciente");
    await user.click(screen.getByRole("button", { name: /nuevo producto/i }));
    await user.type(screen.getByLabelText("Nombre"), "Toalla clínica");
    await user.type(screen.getByLabelText("Precio (CLP)"), "4990");
    await user.type(screen.getByLabelText("Stock"), "12");
    await user.type(screen.getByLabelText("Descripción"), "Toalla de algodón.");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Producto creado.")).toBeInTheDocument();
    expect(await screen.findByText("Toalla clínica")).toBeInTheDocument();
    const llamada = api.llamadas.find((l) => l.metodo === "POST" && l.ruta === "/productos")!;
    expect(llamada.autorizacion).toBe("Bearer token-admin");
    expect(llamada.cuerpo).toMatchObject({ nombre: "Toalla clínica", precio: 4990, stock: 12, categoria: "Adulto" });
  });

  it("el formulario valida antes de llamar a la API", async () => {
    guardarSesionPrevia("ADMIN");
    const user = userEvent.setup();
    renderEn("/admin");
    await screen.findByText("Camisa de paciente");
    await user.click(screen.getByRole("button", { name: /nuevo producto/i }));
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByText(/el nombre es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/precio debe ser un entero/i)).toBeInTheDocument();
    expect(api.llamadas.some((l) => l.metodo === "POST" && l.ruta === "/productos")).toBe(false);
  });

  it("editar un producto envía PUT /productos/{id}", async () => {
    guardarSesionPrevia("ADMIN");
    const user = userEvent.setup();
    renderEn("/admin");
    await user.click(await screen.findByRole("button", { name: "Editar Camisa de paciente" }));
    const precio = screen.getByLabelText("Precio (CLP)");
    await user.clear(precio);
    await user.type(precio, "9500");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Producto actualizado.")).toBeInTheDocument();
    expect(api.llamadas.find((l) => l.metodo === "PUT" && l.ruta === "/productos/5")!.cuerpo).toMatchObject({ precio: 9500 });
  });

  it("eliminar pide confirmación y envía DELETE /productos/{id}", async () => {
    guardarSesionPrevia("ADMIN");
    const user = userEvent.setup();
    renderEn("/admin");
    await user.click(await screen.findByRole("button", { name: "Eliminar Camisa de paciente" }));
    await user.click(screen.getByRole("button", { name: "Sí, eliminar" }));
    expect(await screen.findByText("Producto eliminado.")).toBeInTheDocument();
    expect(api.productos.some((p) => p.id === 5)).toBe(false);
    expect(api.llamadas.some((l) => l.metodo === "DELETE" && l.ruta === "/productos/5")).toBe(true);
  });
});
