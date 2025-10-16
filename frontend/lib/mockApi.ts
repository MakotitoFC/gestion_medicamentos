// lib/mockApi.ts
import type { Producto } from "./store";

const LS_KEY = "mock-productos";

function readProductos(): Producto[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(LS_KEY);
  if (raw) return JSON.parse(raw);

  // seed inicial (sin imágenes)
  const seed: Producto[] = [
    { id: 1, nombre: "Paracetamol 500mg", precio: 3.5, stock: 30 },
    { id: 2, nombre: "Ibuprofeno 400mg", precio: 4.2, stock: 20 },
    { id: 3, nombre: "Amoxicilina 500mg", precio: 2.9, stock: 15 },
    { id: 4, nombre: "Loratadina 10mg", precio: 5.1, stock: 18 },
  ];
  localStorage.setItem(LS_KEY, JSON.stringify(seed));
  return seed;
}

function writeProductos(list: Producto[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(list));
}

export const api = {
  listarMedicamentos: async () => {
    await new Promise((r) => setTimeout(r, 150));
    return readProductos();
  },

  simularPagoPaypal: async (total: number) => {
    await new Promise((r) => setTimeout(r, 700));
    return { status: "approved", idTransaccion: "PAY-" + Math.random().toString(36).slice(2, 10), total };
  },

  registrarPedido: async (payload: any) => {
    await new Promise((r) => setTimeout(r, 300));
    return { ok: true, pedidoId: Math.floor(100000 + Math.random() * 900000), ...payload };
  },

  productos: {
    list: async (): Promise<Producto[]> => {
      await new Promise((r) => setTimeout(r, 150));
      return readProductos();
    },
    create: async (p: Omit<Producto, "id">): Promise<Producto> => {
      const list = readProductos();
      const id = (list.at(-1)?.id ?? 0) + 1;
      const nuevo: Producto = { ...p, id };
      writeProductos([...list, nuevo]);
      await new Promise((r) => setTimeout(r, 150));
      return nuevo;
    },
    update: async (id: number, p: Omit<Producto, "id">): Promise<Producto> => {
      const list = readProductos();
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) throw new Error("No existe el producto");
      const upd: Producto = { ...list[idx], ...p, id };
      list[idx] = upd;
      writeProductos(list);
      await new Promise((r) => setTimeout(r, 150));
      return upd;
    },
    remove: async (id: number): Promise<void> => {
      const list = readProductos().filter((x) => x.id !== id);
      writeProductos(list);
      await new Promise((r) => setTimeout(r, 150));
    },
  },
};
