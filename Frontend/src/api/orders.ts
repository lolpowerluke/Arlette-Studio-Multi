import { api } from "./client";
import type { Order, OrderRequest } from "./types";

export function createOrder(request: OrderRequest): Promise<Order> {
  return api<Order>("/api/orders", { method: "POST", json: request });
}
