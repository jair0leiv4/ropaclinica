import { validarCampo, validarPedido } from "../utils/validaciones";

describe("validarCampo", () => {
  it("rechaza campos vacíos", () => {
    expect(validarCampo("nombre", "   ")).toMatch(/obligatorio/);
  });
  it("acepta correos @duoc.cl, @profesor.duoc.cl y @gmail.com", () => {
    ["a@duoc.cl", "a@profesor.duoc.cl", "a@gmail.com"].forEach((c) => expect(validarCampo("correo", c)).toBe(""));
  });
  it("rechaza otros dominios", () => {
    expect(validarCampo("correo", "a@hotmail.com")).toMatch(/Usa un correo/);
  });
  it("respeta el máximo de caracteres", () => {
    expect(validarCampo("nombre", "x".repeat(101))).toMatch(/Máximo 100/);
  });
});

describe("validarPedido", () => {
  it("devuelve un error por cada campo inválido", () => {
    expect(Object.keys(validarPedido({ nombre: "", correo: "mal", direccion: "" }))).toHaveLength(3);
  });
  it("no devuelve errores con datos correctos", () => {
    expect(validarPedido({ nombre: "Jairo Leiva", correo: "jairo@duoc.cl", direccion: "Av. Siempre Viva 742" })).toEqual({});
  });
});

import { validarCuenta, validarProducto } from "../utils/validaciones";

describe("validarCuenta", () => {
  it("login: sólo exige campos no vacíos", () => {
    expect(validarCuenta("correo", "", "login")).toMatch(/obligatorio/);
    expect(validarCuenta("password", "", "login")).toMatch(/obligatoria/);
    expect(validarCuenta("correo", "cualquiera@otro.com", "login")).toBe("");
  });
  it("registro: exige dominio permitido, nombre y contraseña mínimos", () => {
    expect(validarCuenta("correo", "a@hotmail.com", "registro")).toMatch(/Usa un correo/);
    expect(validarCuenta("correo", "a@duoc.cl", "registro")).toBe("");
    expect(validarCuenta("nombre", "ab", "registro")).toMatch(/al menos 3/);
    expect(validarCuenta("password", "12345", "registro")).toMatch(/al menos 6/);
    expect(validarCuenta("password", "123456", "registro")).toBe("");
  });
});

describe("validarProducto", () => {
  const ok = { nombre: "Toalla", precio: "4990", stock: "10", categoria: "Adulto", descripcion: "Toalla de algodón", imagen: "camisa-adulto" };
  it("acepta un producto correcto", () => {
    expect(validarProducto(ok)).toEqual({});
  });
  it("rechaza precio no entero, stock negativo y campos vacíos", () => {
    const e = validarProducto({ ...ok, nombre: " ", precio: "0", stock: "-1", descripcion: "" });
    expect(Object.keys(e).sort()).toEqual(["descripcion", "nombre", "precio", "stock"]);
  });
});
