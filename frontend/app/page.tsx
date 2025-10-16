"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/mockApi";
import Loader from "@/components/Loader";
import ProductoCard from "@/components/ProductoCard";
import { useFarmaciaStore, Producto } from "@/lib/store";

export default function CatalogoPage() {
  const [productos, setProductos] = useState<Producto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const add = useFarmaciaStore((s) => s.agregarAlCarrito);
  const searchQuery = useFarmaciaStore((s) => s.searchQuery);

  useEffect(() => {
    api.listarMedicamentos()
      .then((list: any) => setProductos(list as Producto[]))
      .catch(() => setError("No se pudo cargar el catálogo."));
  }, []);

  const filtrados = useMemo(() => {
    if (!productos) return null;
    const q = (searchQuery || "").trim().toLowerCase();
    if (!q) return productos;
    return productos.filter((p) =>
      p.nombre.toLowerCase().includes(q)
    );
  }, [productos, searchQuery]);

  if (error) return <div className="card">{error}</div>;
  if (!productos) return <Loader label="Cargando catálogo..." />;

  return (
    <div className="space-y-4">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Catálogo de Medicamentos</h1>
          <p className="text-sm text-slate-600">
            {searchQuery
              ? <>Resultados para <span className="font-medium">&quot;{searchQuery}&quot;</span></>
              : "Selecciona tus productos y continúa al carrito."}
          </p>
        </div>
      </header>

      {filtrados && filtrados.length === 0 ? (
        <div className="card text-sm">
          No se encontraron productos para <span className="font-semibold">&quot;{searchQuery}&quot;</span>.
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {filtrados?.map((p) => (
            <ProductoCard key={p.id} producto={p} onAdd={() => add(p)} />
          ))}
        </section>
      )}
    </div>
  );
}
