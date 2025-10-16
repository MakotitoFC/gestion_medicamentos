"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/mockApi";
import { useFarmaciaStore, Producto } from "@/lib/store";
import Alert from "@/components/Alert";
import Loader from "@/components/Loader";

// util: redimensionar la imagen a máx 512px y devolver dataURL (ligero)
async function readImageAsDataURL(file: File, maxSize = 512): Promise<string> {
  const buf = await file.arrayBuffer();
  const blob = new Blob([buf]);
  const src = URL.createObjectURL(blob);
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(src);
  return canvas.toDataURL("image/jpeg", 0.85);
}

type FormMode = { type: "create" } | { type: "edit"; id: number };

export default function AdminProductosPage() {
  const router = useRouter();
  const usuario = useFarmaciaStore((s) => s.usuario);
  const isAdmin = usuario?.rol === "admin";

  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<Producto[]>([]);
  const [err, setErr] = useState<string | null>(null);

  // UI form
  const [mode, setMode] = useState<FormMode | null>(null);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const [filtro, setFiltro] = useState("");

  useEffect(() => {
    if (!isAdmin) {
      router.replace("/login?next=/admin/productos");
      return;
    }
    (async () => {
      try {
        const data = await api.productos.list();
        setList(data);
      } catch {
        setErr("No se pudo cargar productos.");
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, router]);

  const filtered = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => p.nombre.toLowerCase().includes(q));
  }, [list, filtro]);

  const openCreate = () => {
    setMode({ type: "create" });
    setNombre(""); setPrecio(""); setStock(""); setImageUrl(undefined);
  };
  const openEdit = (p: Producto) => {
    setMode({ type: "edit", id: p.id });
    setNombre(p.nombre); setPrecio(p.precio); setStock(p.stock); setImageUrl(p.imageUrl);
  };
  const closeForm = () => setMode(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      alert("Sube un archivo de imagen (png/jpg).");
      return;
    }
    const dataUrl = await readImageAsDataURL(file, 512);
    setImageUrl(dataUrl);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || precio === "" || stock === "") return;
    setLoading(true);
    try {
      if (mode?.type === "create") {
        const nuevo = await api.productos.create({
          nombre,
          precio: Number(precio),
          stock: Number(stock),
          imageUrl,
        });
        setList((prev) => [...prev, nuevo]);
      } else if (mode?.type === "edit") {
        const upd = await api.productos.update(mode.id, {
          nombre,
          precio: Number(precio),
          stock: Number(stock),
          imageUrl,
        });
        setList((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
      }
      closeForm();
    } catch {
      setErr("No se pudo guardar el producto.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (p: Producto) => {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    setLoading(true);
    try {
      await api.productos.remove(p.id);
      setList((prev) => prev.filter((x) => x.id !== p.id));
    } catch {
      setErr("No se pudo eliminar.");
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) return <Alert>Redirigiendo…</Alert>;
  if (loading) return <Loader label="Cargando productos..." />;

  return (
    <div className="space-y-4">
      {/* Header compacto: input más estrecho + botón tamaño natural */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Productos (CRUD)</h1>
          <p className="text-sm text-slate-600">Administra el catálogo disponible.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            className="input w-56 sm:w-64" // 👈 menos ancho
            placeholder="Buscar…"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
          <button className="btn btn-primary whitespace-nowrap" onClick={openCreate}>
            Nuevo producto
          </button>
        </div>
      </header>

      {err && <Alert kind="error">{err}</Alert>}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-600">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Imagen</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Precio (S/)</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2 font-mono">{p.id}</td>
                <td className="px-4 py-2">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.nombre} className="h-10 w-10 rounded object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded bg-slate-200" />
                  )}
                </td>
                <td className="px-4 py-2">{p.nombre}</td>
                <td className="px-4 py-2">S/ {p.precio.toFixed(2)}</td>
                <td className="px-4 py-2">{p.stock}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2">
                    <button className="btn" onClick={() => openEdit(p)}>Editar</button>
                    <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={() => remove(p)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No hay productos que coincidan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal create/edit */}
      {mode && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {mode.type === "create" ? "Nuevo producto" : `Editar producto #${(mode as any).id}`}
              </h2>
              <button onClick={closeForm} className="rounded p-2 hover:bg-slate-100">✖</button>
            </div>
            <form onSubmit={save} className="space-y-3">
              {/* Imagen */}
              <div>
                <label className="label">Imagen (JPG/PNG)</label>
                <div className="flex items-center gap-3">
                  <label className="btn cursor-pointer">
                    Subir…
                    <input type="file" accept="image/*" onChange={onFile} className="hidden" />
                  </label>
                  {imageUrl && (
                    <>
                      <img src={imageUrl} alt="preview" className="h-12 w-12 rounded object-cover" />
                      <button type="button" className="btn" onClick={() => setImageUrl(undefined)}>
                        Quitar
                      </button>
                    </>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Se redimensiona a máx 512px para optimizar.
                </p>
              </div>

              <div>
                <label className="label">Nombre</label>
                <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Precio (S/)</label>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    min={0}
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value === "" ? "" : Number(e.target.value))}
                    required
                  />
                </div>
                <div>
                  <label className="label">Stock</label>
                  <input
                    className="input"
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value === "" ? "" : Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn" onClick={closeForm}>Cancelar</button>
                <button type="submit" className="btn btn-primary">
                  {mode.type === "create" ? "Crear" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
