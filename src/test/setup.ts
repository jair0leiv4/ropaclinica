import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { act, cleanup } from "@testing-library/react";

afterEach(async () => {
  await act(async () => {}); // deja terminar las peticiones pendientes (fetch simulado) antes de limpiar
  cleanup();
  localStorage.clear();
});
