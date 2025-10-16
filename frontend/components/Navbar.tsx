// "use client";
// import Link from "next/link";
// import { useEffect, useRef, useState } from "react";
// import { usePathname, useRouter } from "next/navigation";
// import { useFarmaciaStore } from "@/lib/store";

// export default function Navbar() {
//   const path = usePathname();
//   const router = useRouter();

//   const usuario = useFarmaciaStore((s) => s.usuario);
//   const logout = useFarmaciaStore((s) => s.logout);
//   const carrito = useFarmaciaStore((s) => s.carrito);
//   const openCart = useFarmaciaStore((s) => s.openCart);

//   const searchQuery = useFarmaciaStore((s) => s.searchQuery);
//   const setSearchQuery = useFarmaciaStore((s) => s.setSearchQuery);
//   const clearSearch = useFarmaciaStore((s) => s.clearSearch);

//   const [qLocal, setQLocal] = useState(searchQuery);
//   const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

//   // Debounce: solo aplica cuando ya estás en "/"
//   useEffect(() => {
//     if (path !== "/") return; // 👈 evita redirecciones desde otras páginas
//     if (debounceRef.current) clearTimeout(debounceRef.current);
//     debounceRef.current = setTimeout(() => {
//       setSearchQuery(qLocal);
//     }, 300);
//     return () => {
//       if (debounceRef.current) clearTimeout(debounceRef.current);
//     };
//   }, [qLocal, path, setSearchQuery]);

//   const isAdmin = usuario?.rol === "admin";

//   const submitSearch = () => {
//     // Actualiza el query global
//     setSearchQuery(qLocal.trim());
//     // Si no estás en catálogo, navega **una sola vez** ahora
//     if (path !== "/") router.push("/");
//   };

//   return (
//     <nav className="sticky top-0 z-30 w-full border-b bg-white/80 backdrop-blur">
//       <div className="container mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
//         <Link href="/" className="shrink-0 text-lg font-semibold">🩺 Farmacia</Link>

//         {/* Buscador */}
//         <div className="flex w-full max-w-xl items-center gap-2">
//           <input
//             value={qLocal}
//             onChange={(e) => setQLocal(e.target.value)}
//             onKeyDown={(e) => {
//               if (e.key === "Escape") { setQLocal(""); clearSearch(); }
//               if (e.key === "Enter") submitSearch(); // 👈 solo aquí navega
//             }}
//             placeholder="Buscar medicamentos…"
//             className="input w-full"
//             aria-label="Buscar medicamentos"
//           />
//           <button
//             type="button"
//             onClick={submitSearch} // 👈 botón explícito
//             className="rounded px-3 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700"
//             aria-label="Buscar"
//             title="Buscar"
//           >
//             Buscar
//           </button>
//           {qLocal ? (
//             <button
//               type="button"
//               onClick={() => { setQLocal(""); clearSearch(); }}
//               className="rounded px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
//               aria-label="Limpiar búsqueda"
//               title="Limpiar"
//             >
//               Limpiar
//             </button>
//           ) : null}
//         </div>

//         <div className="flex shrink-0 items-center gap-3">
//           <Link
//             href="/"
//             className={`text-sm hover:underline ${path === "/" ? "font-semibold underline" : ""}`}
//           >
//             Catálogo
//           </Link>

//           <button
//             type="button"
//             onClick={openCart}
//             className="relative rounded px-3 py-1 text-sm hover:bg-slate-100"
//             aria-label="Abrir carrito"
//           >
//             Carrito
//             <span className="ml-1 inline-block rounded-full bg-blue-600 px-1.5 text-xs font-bold text-white">
//               {carrito.length}
//             </span>
//           </button>

//           {isAdmin && (
//             <Link
//               href="/dashboard"
//               className={`text-sm hover:underline ${path === "/dashboard" ? "font-semibold underline" : ""}`}
//             >
//               Panel de control
//             </Link>
//           )}

//           {usuario ? (
//             <button
//               type="button"
//               className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
//               onClick={() => { logout(); router.replace("/login"); }}
//             >
//               Cerrar sesión ({usuario.rol})
//             </button>
//           ) : (
//             <Link href="/login" className="text-sm hover:underline">Ingresar</Link>
//           )}
//         </div>
//       </div>
//     </nav>
//   );
// }
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();

  const usuario = useFarmaciaStore((s) => s.usuario);
  const logout = useFarmaciaStore((s) => s.logout);
  const carrito = useFarmaciaStore((s) => s.carrito);
  const openCart = useFarmaciaStore((s) => s.openCart);

  const searchQuery = useFarmaciaStore((s) => s.searchQuery);
  const setSearchQuery = useFarmaciaStore((s) => s.setSearchQuery);
  const clearSearch = useFarmaciaStore((s) => s.clearSearch);

  const [qLocal, setQLocal] = useState(searchQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce SOLO en catálogo
  useEffect(() => {
    if (path !== "/") return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearchQuery(qLocal), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [qLocal, path, setSearchQuery]);

  const isAdmin = usuario?.rol === "admin";

  const submitSearch = () => {
    setSearchQuery(qLocal.trim());
    if (path !== "/") router.push("/");
  };

  return (
    <nav className="sticky top-0 z-30 w-full border-b bg-white/80 backdrop-blur">
      <div className="container mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="shrink-0 text-lg font-semibold">🩺 Farmacia</Link>

        {/* Buscador */}
        <div className="flex w-full max-w-xl items-center gap-2">
          <input
            value={qLocal}
            onChange={(e) => setQLocal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") { setQLocal(""); clearSearch(); }
              if (e.key === "Enter") submitSearch();
            }}
            placeholder="Buscar medicamentos…"
            className="input w-full"
            aria-label="Buscar medicamentos"
          />
          <button
            type="button"
            onClick={submitSearch}
            className="rounded px-3 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            Buscar
          </button>
          {qLocal ? (
            <button
              type="button"
              onClick={() => { setQLocal(""); clearSearch(); }}
              className="rounded px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
              title="Limpiar"
            >
              Limpiar
            </button>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/"
            className={`text-sm hover:underline ${path === "/" ? "font-semibold underline" : ""}`}
          >
            Catálogo
          </Link>

          {/* SOLO CLIENTE: Carrito */}
          {!isAdmin && (
            <button
              type="button"
              onClick={openCart}
              className="relative rounded px-3 py-1 text-sm hover:bg-slate-100"
              aria-label="Abrir carrito"
            >
              Carrito
              <span className="ml-1 inline-block rounded-full bg-blue-600 px-1.5 text-xs font-bold text-white">
                {carrito.length}
              </span>
            </button>
          )}

          {/* SOLO ADMIN: módulos */}
          {isAdmin && (
            <>
              <Link
                href="productos"
                className={`text-sm hover:underline ${path === "/admin/productos" ? "font-semibold underline" : ""}`}
              >
                Productos
              </Link>
              <Link
                href="/dashboard"
                className={`text-sm hover:underline ${path === "/admin/dashboard" ? "font-semibold underline" : ""}`}
              >
                Panel de control
              </Link>
            </>
          )}

          {usuario ? (
            <button
              type="button"
              className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
              onClick={() => { logout(); router.replace("/login"); }}
            >
              Cerrar sesión ({usuario.rol})
            </button>
          ) : (
            <Link href="/login" className="text-sm hover:underline">Ingresar</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
