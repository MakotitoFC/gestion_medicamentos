"use client";
import { useFarmaciaStore, Producto } from "@/lib/store";

export default function ProductoCard({
  producto,
  onAdd,
}: {
  producto: Producto;
  onAdd: () => void;
}) {
  const usuario = useFarmaciaStore((s) => s.usuario);
  const isAdmin = usuario?.rol === "admin";

  return (
    <div className="card flex flex-col">
      {producto.imageUrl ? (
        <img src={producto.imageUrl} alt={producto.nombre} className="mb-2 h-24 w-full rounded object-cover" />
      ) : (
        <div className="mb-2 h-24 w-full rounded bg-slate-100" />
      )}
      <div className="flex-1">
        <div className="font-semibold">{producto.nombre}</div>
        <div className="text-sm text-slate-600">Stock: {producto.stock}</div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-lg font-bold">S/ {producto.precio.toFixed(2)}</div>
        {!isAdmin && (
          <button className="btn btn-primary" onClick={onAdd}>
            Agregar
          </button>
        )}
      </div>
    </div>
  );
}
