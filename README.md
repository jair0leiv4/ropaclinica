# RopaClínica — Parte 3 (React + Spring Boot + JWT)

Tienda online de ropa de cama y de paciente para uso hospitalario. Proyecto de **Jairo Leiva** para
**DSY1104 — Desarrollo Fullstack II** (DUOC UC).

| Evaluación | Contenido |
|---|---|
| Parcial 1 | Sitio con HTML, CSS y JavaScript puro (ver historial de Git) |
| Parcial 2 | Frontend en React + Vite + TypeScript, Bootstrap, React Router, Atomic Design |
| **Parcial 3 (esta versión)** | **Backend Spring Boot con base de datos, API REST con Swagger, integración frontend ↔ backend, autenticación JWT con roles y manejo de sesión** |

## Arquitectura

```
┌────────────────────┐   fetch + JSON    ┌──────────────────────────┐    JPA     ┌─────────────┐
│  Frontend (React)  │ ────────────────► │  Backend (Spring Boot)   │ ─────────► │ H2 / MySQL  │
│  http://localhost  │   Authorization:  │  http://localhost:8080   │            │             │
│  :5173             │ ◄──────────────── │  /api/**  ·  Swagger UI  │ ◄───────── │             │
└────────────────────┘   Bearer <JWT>    └──────────────────────────┘            └─────────────┘
```

```
ropaclinica/
├── src/                  Frontend React (raíz del repo)
│   ├── components/       atoms · molecules · organisms · templates (Atomic Design)
│   ├── pages/            Inicio, Productos, ProductoDetalle, Carrito, Login, Registro, MisPedidos, Admin, 403, 404
│   ├── context/          AuthContext (sesión JWT) · ProductosContext (catálogo desde la API) · CarritoContext
│   ├── services/         api.ts (cliente HTTP) · authApi · productosApi · pedidosApi · sesion.ts
│   └── test/             pruebas (API simulada)
└── backend/              API REST Spring Boot (Maven)
    └── src/main/java/cl/duoc/ropaclinica/
        ├── model/        Producto, Usuario, Pedido, PedidoItem, Rol          (entidades JPA)
        ├── repository/   Spring Data JPA
        ├── service/      ProductoService, PedidoService, AuthService         (lógica de negocio)
        ├── controller/   AuthController, ProductoController, PedidoController (endpoints REST)
        ├── security/     JwtService, JwtAuthFilter, SecurityConfig
        ├── exception/    GlobalExceptionHandler (404, 400, 401, 403, 409)
        └── config/       OpenApiConfig (Swagger), DataLoader (datos iniciales)
```

## Cómo ejecutarlo

Requisitos: **Java 17+**, **Maven 3.9+** y **Node 20+**.

### 1) Backend (puerto 8080)

```bash
cd backend
mvn spring-boot:run          # usa H2 en archivo: no hay que instalar ninguna base de datos
mvn test                     # pruebas de integración de la API
```

- Swagger UI: <http://localhost:8080/swagger-ui.html>
- Consola H2: <http://localhost:8080/h2-console> (JDBC URL `jdbc:h2:file:./data/ropaclinica`, usuario `sa`, sin contraseña)
- **MySQL (opcional):** crear la base `CREATE DATABASE ropaclinica CHARACTER SET utf8mb4;` y ejecutar
  `mvn spring-boot:run -Dspring-boot.run.profiles=mysql` (usuario/clave por las variables `DB_USER` / `DB_PASSWORD`).
- La primera vez que arranca con la base vacía se cargan los 10 productos y 2 usuarios de demostración.

| Usuario | Correo | Contraseña | Rol |
|---|---|---|---|
| Administrador | `admin@duoc.cl` | `Admin123` | ADMIN |
| Cliente demo | `cliente@duoc.cl` | `Cliente123` | CLIENTE |

### 2) Frontend (puerto 5173)

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # pruebas del frontend
npm run build      # compila para producción (dist/)
```

La URL de la API es `http://localhost:8080/api` por defecto; para cambiarla copiar `.env.example` a `.env` y editar `VITE_API_URL`.

## API REST

Documentada en Swagger. Para probar endpoints protegidos: `POST /api/auth/login` → copiar el `token` → botón **Authorize** → pegar el token.

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/registro` | Público | Crea una cuenta (rol CLIENTE) y devuelve el JWT |
| POST | `/api/auth/login` | Público | Inicia sesión y devuelve el JWT |
| GET | `/api/auth/me` | Autenticado | Datos del usuario del token (valida la sesión) |
| GET | `/api/productos` | Público | Lista productos (`?categoria=Adulto\|Pediátrico`) |
| GET | `/api/productos/{id}` | Público | Detalle de un producto |
| POST | `/api/productos` | **ADMIN** | Crea un producto |
| PUT | `/api/productos/{id}` | **ADMIN** | Actualiza un producto |
| DELETE | `/api/productos/{id}` | **ADMIN** | Elimina un producto |
| POST | `/api/pedidos` | CLIENTE / ADMIN | Confirma un pedido (valida stock, descuenta inventario, aplica cupón) |
| GET | `/api/pedidos/mis-pedidos` | CLIENTE / ADMIN | Historial del usuario |
| GET | `/api/pedidos` | **ADMIN** | Todos los pedidos |

Códigos de error: `400` datos inválidos (con detalle por campo en `errores`) · `401` sin sesión o token inválido · `403` sin el rol requerido · `404` no existe · `409` conflicto (correo repetido, stock insuficiente, producto con pedidos asociados).

## Modelo de datos y lógica de negocio

`Usuario (1) ──< Pedido (1) ──< PedidoItem >── (1) Producto`

- **El servidor nunca confía en precios ni totales del cliente:** al crear un pedido lee el precio desde la base, valida el stock,
  descuenta el inventario y calcula el cupón `DUOC10` (10 %). Todo ocurre en una transacción: si algo falla, no se guarda nada.
- El precio de cada ítem queda congelado en `PedidoItem.precioUnitario` (cambios posteriores de precio no alteran pedidos antiguos).
- Las contraseñas se guardan con **BCrypt**.
- Las mismas reglas de validación (correo `@duoc.cl`, `@profesor.duoc.cl`, `@gmail.com`) existen en el frontend (respuesta inmediata) y en el backend (seguridad real).

## Seguridad: JWT y roles

1. `POST /api/auth/login` valida credenciales y devuelve un **JWT** firmado (HS256) con el correo, el rol y un vencimiento (120 min).
2. El frontend envía `Authorization: Bearer <token>` en cada petición protegida (`services/api.ts`).
3. `JwtAuthFilter` valida el token en cada request y deja al usuario con su rol en el contexto de seguridad; la API es **stateless** (sin sesión en el servidor).
4. `SecurityConfig` define quién accede a qué (tabla anterior). Sin sesión → 401; con sesión pero sin rol → 403.
5. El secreto del JWT se configura con la variable de entorno `JWT_SECRET` (hay un valor de desarrollo por defecto; **no usarlo en producción**).

## Manejo de sesión en el frontend

`AuthContext` + `services/sesion.ts`:

- El token y los datos del usuario se guardan en `localStorage` → **la sesión persiste al recargar la página**.
- Al abrir la app se restaura la sesión y se valida el token con `GET /api/auth/me`.
- La sesión se cierra automáticamente cuando el token vence o cuando el backend responde `401`.
- `RutaProtegida` protege rutas: sin sesión redirige a `/login` (y vuelve a donde el usuario quería ir); con sesión pero sin rol muestra **403**.
- La barra de navegación muestra al usuario, "Mis pedidos", "Administración" (sólo ADMIN) y "Salir".

| Ruta | Acceso |
|---|---|
| `/`, `/productos`, `/productos/:id`, `/carrito`, `/login`, `/registro` | Público (para confirmar el pedido hay que iniciar sesión) |
| `/mis-pedidos` | Usuario con sesión |
| `/admin` | Sólo ADMIN (CRUD de productos y revisión de todos los pedidos) |

## Flujo de datos frontend ↔ backend

1. `ProductosProvider` llama a `GET /productos` al iniciar y comparte el catálogo con todas las páginas (carga, error y "Reintentar" incluidos).
2. El carrito (estado en React + `localStorage`) guarda sólo ids y cantidades; precios y stock siempre salen del catálogo de la API.
3. Al confirmar, el frontend envía `POST /pedidos` con `{ direccion, cupon, items:[{productoId, cantidad}] }` y el token. El backend responde con el pedido ya calculado.
4. Se vacía el carrito, se recarga el catálogo (el stock cambió) y se muestra el número de pedido. Si el backend rechaza el pedido (p. ej. `409` por stock), el mensaje se muestra y el carrito se conserva.
5. El panel `/admin` usa `POST/PUT/DELETE /productos` y refresca la tabla con la respuesta del servidor.

## Pruebas

- **Backend** (`mvn test`): pruebas de integración con `MockMvc` y H2 en memoria — registro/login, JWT (token ausente/alterado), CRUD de productos por rol (401/403/201/404/409), validaciones (400) y pedidos (total y cupón calculados en servidor, stock descontado, rollback con stock insuficiente).
- **Frontend** (`npm run test`): Vitest + Testing Library con una API simulada — catálogo desde la API, error de red con reintento, login/registro, persistencia de sesión tras recargar, token vencido, 401 → cierre de sesión, rutas protegidas por rol, confirmación de pedido (payload y `Authorization`), CRUD del administrador y validaciones.

## Tecnologías

React 19 · Vite · TypeScript · Bootstrap 5 · React Router · Vitest — Spring Boot 3.3 · Spring Security · Spring Data JPA · springdoc-openapi (Swagger) · jjwt · H2 / MySQL
