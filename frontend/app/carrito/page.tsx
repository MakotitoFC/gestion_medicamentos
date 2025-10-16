"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";

export default function CarritoFullPage() {
  const router = useRouter();
  const {
    carrito, actualizarCantidad, eliminarDelCarrito,
    envio, setEnvio,
  } = useFarmaciaStore();

  // Subtotal / Descuentos / Total (simulado)
  const subtotal = useMemo(
    () => carrito.reduce((acc, p) => acc + p.precio * (p.cantidad || 1), 0),
    [carrito]
  );
  const descuentos = useMemo(() => {
    // Demo: 10% si hay 2+ productos distintos
    return carrito.length >= 2 ? subtotal * 0.1 : 0;
  }, [carrito, subtotal]);
  const totalPagar = useMemo(() => subtotal - descuentos, [subtotal, descuentos]);

  return (
    <div className="space-y-6">
      {/* Pestañas superiores */}
      <div className="flex items-center gap-6">
        <div className="rounded-full bg-blue-50 px-5 py-2 text-blue-600 shadow-sm">
          <span className="mr-2">🛒</span> <span className="font-semibold">Mi carrito</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_360px]">
        {/* IZQ: Lista */}
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 text-sm font-semibold text-slate-700">InkaFarma ({carrito.length})</div>
          <hr className="mb-2" />
          <div className="grid grid-cols-[1fr_140px_160px_120px_90px] items-center gap-2 px-2 text-xs font-semibold text-slate-500 max-md:hidden">
            <div>PRODUCTOS</div>
            <div>PRESENTACIÓN</div>
            <div>CANTIDAD</div>
            <div>SUB TOTAL</div>
            <div></div>
          </div>
          <hr className="my-2" />

          {carrito.length === 0 ? (
            <div className="card text-sm">
              Tu carrito está vacío.{" "}
              <Link href="/" className="text-blue-600 underline">Ir al catálogo</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {carrito.map((p) => (
                <div
                  key={p.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-xl border p-3 md:grid-cols-[1fr_140px_160px_120px_90px]"
                >
                  {/* Producto */}
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 rounded-lg bg-orange-100" />
                    <div>
                      <div className="text-sm font-semibold">{p.nombre}</div>
                      <div className="text-[11px] text-slate-500">BOLSA 80 UN</div>
                    </div>
                  </div>

                  {/* Presentación (mock) */}
                  <div className="max-md:-mt-2">
                    <select className="input">
                      <option>Bolsa</option>
                      <option>Caja</option>
                      <option>Unidad</option>
                    </select>
                  </div>

                  {/* Cantidad */}
                  <div className="flex items-center gap-2">
                    <button
                      className="h-9 w-9 rounded-full border text-lg"
                      onClick={() => actualizarCantidad(p.id, Math.max(1, (p.cantidad || 1) - 1))}
                    >−</button>
                    <input
                      className="input w-20 text-center"
                      type="number"
                      min={1}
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

                  {/* Subtotal */}
                  <div className="text-sm font-semibold text-slate-700">
                    S/ {(p.precio * (p.cantidad || 1)).toFixed(2)}
                  </div>

                  {/* Eliminar */}
                  <div className="text-right">
                    <button className="text-sm font-semibold text-orange-600 hover:underline" onClick={() => eliminarDelCarrito(p.id)}>
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Dirección de envío (opcional aquí también) */}
          <div className="mt-5 grid gap-3 rounded-2xl border p-4 sm:grid-cols-3">
            <div className="sm:col-span-3 text-sm font-semibold">Dirección de envío</div>
            <input
              className="input sm:col-span-2"
              placeholder="Dirección"
              value={envio.direccion}
              onChange={(e) => setEnvio({ direccion: e.target.value })}
            />
            <input
              className="input"
              placeholder="Teléfono"
              value={envio.telefono}
              onChange={(e) => setEnvio({ telefono: e.target.value })}
            />
            <input
              className="input sm:col-span-3"
              placeholder="Referencia (opcional)"
              value={envio.referencia ?? ""}
              onChange={(e) => setEnvio({ referencia: e.target.value })}
            />
          </div>
        </div>

        {/* DER: Resumen */}
        <aside className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">Resumen de compra</h3>
          <hr className="my-3" />
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-medium">S/ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Descuentos adicionales</span>
              <span className="font-medium text-slate-700">- S/ {descuentos.toFixed(2)}</span>
            </div>
          </div>
          <hr className="my-3" />
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Total a pagar</span>
            <span className="text-base font-bold">S/ {totalPagar.toFixed(2)}</span>
          </div>

          <button
            className="btn btn-primary mt-4 w-full rounded-full py-3 text-base"
            onClick={() => router.push("/confirmacion")}
            disabled={carrito.length === 0}
          >
            Ir a comprar
          </button>

          <p className="mt-2 text-center text-xs text-slate-500">
            Precios incluyen IGV. El descuento es solo demostrativo.
          </p>
        </aside>
      </div>
    </div>
  );
}
