"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import jsPDF from "jspdf";
import Alert from "@/components/Alert";
import { generateAdminReportPDF } from "@/lib/pdf";

// ---- MOCKS (igual que antes) ----
type Venta = { mes: string; ventas: number; ingresos: number };
type Pedido = { id: number; fecha: string; cliente: string; total: number; estado: string };
type Stock = { id: number; nombre: string; stock: number };

const dataVentas: Venta[] = [
  { mes: "Enero", ventas: 120, ingresos: 820 },
  { mes: "Febrero", ventas: 180, ingresos: 1130 },
  { mes: "Marzo", ventas: 90, ingresos: 590 },
  { mes: "Abril", ventas: 150, ingresos: 980 },
];

const pedidosRecientes: Pedido[] = [
  { id: 10234, fecha: "2025-10-10", cliente: "Juan Pérez", total: 45.6, estado: "completado" },
  { id: 10235, fecha: "2025-10-11", cliente: "Ana Torres", total: 28.9, estado: "enviado" },
  { id: 10236, fecha: "2025-10-12", cliente: "Luis Díaz", total: 62.3, estado: "confirmado" },
];

const inventario: Stock[] = [
  { id: 1, nombre: "Paracetamol 500mg", stock: 30 },
  { id: 2, nombre: "Ibuprofeno 400mg", stock: 20 },
  { id: 3, nombre: "Amoxicilina 500mg", stock: 15 },
  { id: 4, nombre: "Loratadina 10mg", stock: 18 },
  { id: 5, nombre: "Omeprazol 20mg", stock: 25 },
];

// --------- GUARD (no cambia cantidad de hooks) ----------
export default function AdminDashboardPage() {
  const router = useRouter();
  const usuario = useFarmaciaStore((s) => s.usuario);
  const isAdmin = usuario?.rol === "admin";

  // Este hook SIEMPRE se llama, sin condicionar nada
  useEffect(() => {
    if (!isAdmin) {
      router.replace("/login?next=/admin/dashboard");
    }
  }, [isAdmin, router]);

  // Renderiza algo liviano mientras redirige si NO es admin
  if (!isAdmin) {
    return <Alert>Redirigiendo al login…</Alert>;
  }

  // Solo si es admin, montamos el componente que tiene MÁS hooks
  return <AdminDashboardContent />;
}

// ---------- CONTENIDO (tus gráficos, tablas, PDF) ----------
function AdminDashboardContent() {
  const [data, setData] = useState<Venta[] | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setData(dataVentas), 200);
    return () => clearTimeout(t);
  }, []);

  const generarPDF = () => {
    generateAdminReportPDF({
      ventas: data ?? [],
      pedidos: pedidosRecientes,
      inventario,
    });
  };

  // const generarPDF = () => {
  //   const pdf = new jsPDF();
  //   pdf.text("Reporte de Ventas - Farmacia Inteligente", 14, 16);
  //   pdf.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 26);
  //   pdf.text("Ventas e ingresos:", 14, 40);
  //   data?.forEach((d, i) => {
  //     pdf.text(`${i + 1}. ${d.mes} - Ventas: ${d.ventas}, Ingresos: S/ ${d.ingresos}`, 20, 50 + i * 8);
  //   });
  //   pdf.text("Pedidos recientes:", 14, 50 + (data?.length ?? 0) * 8 + 10);
  //   pedidosRecientes.forEach((p, i) => {
  //     pdf.text(
  //       `${i + 1}. #${p.id} | ${p.fecha} | ${p.cliente} | S/ ${p.total.toFixed(2)} | ${p.estado}`,
  //       20,
  //       50 + (data?.length ?? 0) * 8 + 20 + i * 8
  //     );
  //   });
  //   pdf.save("reporte_ventas.pdf");
  // };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel de Control</h1>

      {!data ? (
        <Alert>Obteniendo datos…</Alert>
      ) : (
        <>
          {/* Gráfico Ventas */}
          <div className="card">
            <h2 className="mb-2 text-lg font-semibold">Ventas por mes</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="ventas" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico Ingresos */}
          <div className="card">
            <h2 className="mb-2 text-lg font-semibold">Ingresos por mes (S/)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="ingresos" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pedidos recientes */}
          <div className="card">
            <h2 className="mb-3 text-lg font-semibold">Pedidos recientes</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600">
                    <th className="py-2">#</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidosRecientes.map((p) => (
                    <tr key={p.id} className="border-t">
                      <td className="py-2 font-mono">#{p.id}</td>
                      <td>{p.fecha}</td>
                      <td>{p.cliente}</td>
                      <td>S/ {p.total.toFixed(2)}</td>
                      <td><span className="rounded bg-slate-100 px-2 py-0.5">{p.estado}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventario */}
          <div className="card">
            <h2 className="mb-3 text-lg font-semibold">Estado de inventario</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {inventario.map((s) => (
                <div key={s.id} className="rounded-lg border p-3">
                  <div className="font-medium">{s.nombre}</div>
                  <div className="text-sm text-slate-600">Stock: {s.stock}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={generarPDF}>Descargar Reporte PDF</button>
          </div>
        </>
      )}
    </div>
  );
}
