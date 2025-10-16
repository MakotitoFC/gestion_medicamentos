"use client";
import { useFarmaciaStore } from "@/lib/store";
import Link from "next/link";

export default function ResumenPage() {
  const estado = useFarmaciaStore((s) => s.estadoPedido);

  return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <h1 className="text-2xl font-bold text-green-600">✅ Pedido confirmado</h1>
      <p>Tu pedido fue procesado con éxito.</p>
      <p className="text-sm text-slate-600">
        Estado actual: <span className="font-semibold">{estado ?? "confirmado"}</span>.  
        El voucher con código QR ha sido enviado a tu WhatsApp (simulado).
      </p>
      <div>
        <Link href="/" className="btn btn-primary">Volver al catálogo</Link>
      </div>
    </div>
  );
}
