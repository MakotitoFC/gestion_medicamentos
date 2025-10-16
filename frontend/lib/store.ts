import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Rol = "cliente" | "admin";

export interface Usuario {
  nombre: string;
  correo: string;
  direccion: string;
  telefono: string;
  rol: Rol;
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  cantidad?: number;
  imageUrl?: string;
}

export type EstadoPedido = "pendiente" | "confirmado" | "enviado" | "completado";

export interface DireccionEnvio {
  direccion: string;
  referencia?: string;
  telefono: string;
}

interface FarmaciaState {
  // datos
  carrito: Producto[];
  usuario: Usuario | null;
  estadoPedido: EstadoPedido | null;
  envio: DireccionEnvio;

  // UI: Drawer del carrito
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  // Buscador global
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  clearSearch: () => void;

  // carrito
  agregarAlCarrito: (p: Producto) => void;
  actualizarCantidad: (id: number, cantidad: number) => void;
  eliminarDelCarrito: (id: number) => void;
  limpiarCarrito: () => void;
  total: () => string;

  // auth
  registrarUsuario: (u: Usuario) => void;
  login: (correo: string, rol: Rol) => void;
  logout: () => void;

  // pedido
  setEstadoPedido: (e: EstadoPedido) => void;

  // envío
  setEnvio: (e: Partial<DireccionEnvio>) => void;
}

export const useFarmaciaStore = create<FarmaciaState>()(
  persist(
    (set, get) => ({
      carrito: [],
      usuario: null,
      estadoPedido: null,
      envio: { direccion: "", referencia: "", telefono: "" },

      // UI drawer
      cartOpen: false,
      openCart: () => set({ cartOpen: true }),
      closeCart: () => set({ cartOpen: false }),
      toggleCart: () => set({ cartOpen: !get().cartOpen }),

      // Buscador
      searchQuery: "",
      setSearchQuery: (q) => set({ searchQuery: q }),
      clearSearch: () => set({ searchQuery: "" }),

      // carrito
      agregarAlCarrito: (producto) => {
        const existe = get().carrito.find((p) => p.id === producto.id);
        if (existe) {
          set({
            carrito: get().carrito.map((p) =>
              p.id === producto.id ? { ...p, cantidad: (p.cantidad || 1) + 1 } : p
            ),
          });
        } else {
          set({ carrito: [...get().carrito, { ...producto, cantidad: 1 }] });
        }
      },
      actualizarCantidad: (id, cantidad) => {
        if (cantidad <= 0) {
          set({ carrito: get().carrito.filter((p) => p.id !== id) });
        } else {
          set({
            carrito: get().carrito.map((p) => (p.id === id ? { ...p, cantidad } : p)),
          });
        }
      },
      eliminarDelCarrito: (id) =>
        set({ carrito: get().carrito.filter((p) => p.id !== id) }),
      limpiarCarrito: () => set({ carrito: [] }),

      total: () =>
        get()
          .carrito.reduce((acc, p) => acc + p.precio * (p.cantidad || 1), 0)
          .toFixed(2),

      registrarUsuario: (u) => set({ usuario: u }),
      login: (correo, rol) =>
        set({
          usuario: {
            nombre: correo.split("@")[0],
            correo,
            rol,
            direccion: "",
            telefono: "",
          },
        }),
      logout: () => set({ usuario: null }),

      setEstadoPedido: (e) => set({ estadoPedido: e }),
      setEnvio: (e) => set({ envio: { ...get().envio, ...e } }),
    }),
    {
      name: "farmacia-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        carrito: s.carrito,
        usuario: s.usuario,
        envio: s.envio,
        searchQuery: s.searchQuery,
      }),
    }
  )
);
