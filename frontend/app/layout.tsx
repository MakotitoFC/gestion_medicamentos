// import "./globals.css";
// import Navbar from "@/components/Navbar";
// import type { Metadata } from "next";

// export const metadata: Metadata = {
//   title: "Farmacia Inteligente",
//   description: "Frontend (simulado) con Next.js + Tailwind + Zustand + Recharts + jsPDF",
// };

// export default function RootLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <html lang="es">
//       <body className="min-h-screen flex flex-col">
//         <Navbar />
//         <main className="container mx-auto w-full max-w-6xl px-4 py-6 flex-1">
//           {children}
//         </main>
//         <footer className="border-t bg-white py-4 text-center text-sm text-slate-600">
//           © {new Date().getFullYear()} Farmacia Inteligente — Frontend demo
//         </footer>
//       </body>
//     </html>
//   );
// }
import "./globals.css";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Farmacia Inteligente",
  description: "Frontend (simulado) con Next.js + Tailwind + Zustand + Recharts + jsPDF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="container mx-auto w-full max-w-6xl px-4 py-6 flex-1">
          {children}
        </main>
        <footer className="border-t bg-white py-4 text-center text-sm text-slate-600">
          © {new Date().getFullYear()} Farmacia Inteligente — Frontend demo
        </footer>

        {/* Drawer global */}
        <CartDrawer />
      </body>
    </html>
  );
}
