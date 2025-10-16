"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";

export default function CartDrawer() {
  const router = useRouter();
  const {
    cartOpen, closeCart,
    carrito, actualizarCantidad, eliminarDelCarrito, total,
    envio, setEnvio,
  } = useFarmaciaStore();

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [cartOpen]);

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[9998] bg-black/40 transition-opacity duration-200
          ${cartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        className={`fixed right-0 top-0 z-[9999] h-full w-full max-w-md bg-white shadow-2xl
          transform transition-transform duration-200
          ${cartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-lg font-semibold">Tu carrito</h2>
          <button onClick={closeCart} aria-label="Cerrar" className="rounded p-2 hover:bg-slate-100">✖</button>
        </div>

        {/* Content */}
        <div className="flex h-[calc(100%-52px)] flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {carrito.length === 0 ? (
              <p className="text-sm text-slate-600">No hay productos aún.</p>
            ) : (
              <div className="space-y-3">
                {carrito.map((p) => (
                  <div key={p.id} className="rounded-xl border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium">{p.nombre}</div>
                        <div className="text-xs text-slate-500">S/ {p.precio.toFixed(2)}</div>
                      </div>
                      <button className="text-red-600 hover:underline" onClick={() => eliminarDelCarrito(p.id)}>
                        Eliminar
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="label">Cantidad</span>
                      <div className="flex items-center gap-2">
                        <button
                          className="h-9 w-9 rounded-full border text-lg"
                          onClick={() => actualizarCantidad(p.id, Math.max(1, (p.cantidad || 1) - 1))}
                        >−</button>
                        <input
                          type="number"
                          min={1}
                          className="input w-20 text-center"
                          value={p.cantidad ?? 1}
                          onChange={(e) => {
                            const val = Math.max(1, parseInt(e.target.value || "1", 10));
                            actualizarCantidad(p.id, val);
                          }}
                        />
                        <button
                          className="h-9 w-9 rounded-full border text-lg"
                          onClick={() => actualizarCantidad(p.id, (p.cantidad || 1) + 1)}
                        >+</button>
                      </div>
                    </div>
                    <div className="mt-1 text-right text-sm font-semibold">
                      Subtotal: S/ {(p.precio * (p.cantidad || 1)).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Dirección de envío */}
            <div className="mt-4 space-y-2 rounded-xl border p-3">
              <h3 className="text-sm font-semibold">Dirección de envío</h3>
              <input
                className="input"
                placeholder="Dirección"
                value={envio.direccion}
                onChange={(e) => setEnvio({ direccion: e.target.value })}
              />
              <input
                className="input"
                placeholder="Referencia (opcional)"
                value={envio.referencia ?? ""}
                onChange={(e) => setEnvio({ referencia: e.target.value })}
              />
              <input
                className="input"
                placeholder="Teléfono de contacto"
                value={envio.telefono}
                onChange={(e) => setEnvio({ telefono: e.target.value })}
              />
            </div>
          </div>

          {/* Footer: Ir a carrito + Confirmar compra */}
          <div className="border-t p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-slate-600">Total</span>
              <span className="text-xl font-bold">S/ {total()}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                className="btn bg-slate-200"
                onClick={() => { closeCart(); router.push("/carrito"); }}
              >
                Ir a carrito
              </button>
              <button
                className="btn btn-primary"
                onClick={() => { closeCart(); router.push("/confirmacion"); }}
                disabled={carrito.length === 0}
              >
                Confirmar compra
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">Los precios incluyen IGV.</p>
          </div>
        </div>
      </aside>
    </>
  );
}
