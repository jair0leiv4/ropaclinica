import { peticion } from "./api";
import type { PedidoEntrada, PedidoRespuesta } from "../types/Api";

export const crearPedido = (pedido: PedidoEntrada) =>
  peticion<PedidoRespuesta>("/pedidos", { metodo: "POST", cuerpo: pedido, auth: true });

export const listarMisPedidos = () => peticion<PedidoRespuesta[]>("/pedidos/mis-pedidos", { auth: true });

export const listarTodosLosPedidos = () => peticion<PedidoRespuesta[]>("/pedidos", { auth: true });
