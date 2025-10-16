"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";
import { api } from "@/lib/mockApi";
import Loader from "@/components/Loader";
import Alert from "@/components/Alert";
import QRCode from "qrcode";
import { generateCustomerVoucherPDF } from "@/lib/pdf";

export default function ConfirmacionPage() {
  const { carrito, total, limpiarCarrito, setEstadoPedido, envio } = useFarmaciaStore();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const router = useRouter();

  const enviarWhatsApp = (texto: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank");
  };

  const pagar = async () => {
    if (!envio.direccion || !envio.telefono) {
      setMsg({ kind: "error", text: "Completa la dirección y el teléfono de envío." });
      return;
    }

    setLoading(true);
    setMsg(null);
    try {
      const t = parseFloat(total());
      const pay = await api.simularPagoPaypal(t);

      if (pay.status === "approved") {
        setEstadoPedido("confirmado");
        const reg = await api.registrarPedido({
          items: carrito,
          total: t,
          transaccion: pay.idTransaccion,
          envio,
        });

        // Datos del voucher + QR
        const voucher = {
          pedidoId: reg.pedidoId,
          total: t,
          transaccion: pay.idTransaccion,
          fecha: new Date().toISOString(),
          envio,
          items: carrito.map((c) => ({
            id: c.id,
            nombre: c.nombre,
            cantidad: c.cantidad || 1,
            precio: c.precio,
          })),
        };
        const qrDataUrl = await QRCode.toDataURL(JSON.stringify(voucher), { width: 256 });

        // ✅ Genera y descarga SOLO una vez (PDF profesional con QR)
        generateCustomerVoucherPDF({ ...voucher, qrDataUrl });

        // Notificación simulada por WhatsApp
        enviarWhatsApp(
          `✅ Pedido confirmado #${voucher.pedidoId}\n` +
            `Total: S/ ${voucher.total.toFixed(2)}\n` +
            `Tx: ${voucher.transaccion}\n` +
            `Envío: ${voucher.envio.direccion}${voucher.envio.referencia ? " (" + voucher.envio.referencia + ")" : ""}\n` +
            `Tel: ${voucher.envio.telefono}\n` +
            `Fecha: ${new Date(voucher.fecha).toLocaleString()}\n` +
            `*Se adjunta voucher (descargado en tu dispositivo).*`
        );

        limpiarCarrito();
        setMsg({
          kind: "success",
          text: "Pago aprobado. Voucher con QR generado y WhatsApp abierto (simulado).",
        });
        setTimeout(() => router.push("/resumen"), 900);
      } else {
        setMsg({ kind: "error", text: "Pago rechazado. Intenta nuevamente." });
      }
    } catch {
      setMsg({ kind: "error", text: "Ocurrió un problema al procesar el pago." });
    } finally {
      setLoading(false);
    }
  };

  if (carrito.length === 0) {
    return <Alert kind="info">Tu carrito está vacío. Ve al catálogo para añadir productos.</Alert>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Confirmar pedido</h1>

      <div className="card divide-y">
        {carrito.map((p) => (
          <div key={p.id} className="flex items-center justify-between py-2">
            <span>
              {p.nombre} <span className="text-xs text-slate-500">x{p.cantidad ?? 1}</span>
            </span>
            <span className="font-medium">S/ {(p.precio * (p.cantidad || 1)).toFixed(2)}</span>
          </div>
        ))}

        <div className="flex items-center justify-between py-2">
          <span className="font-semibold">Envío a</span>
          <span className="text-right text-sm text-slate-700">
            {envio.direccion} {envio.referencia ? `(${envio.referencia})` : ""} — {envio.telefono}
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <span className="font-semibold">Total</span>
          <span className="text-lg font-bold">S/ {total()}</span>
        </div>
      </div>

      {msg && <Alert kind={msg.kind === "success" ? "success" : "error"}>{msg.text}</Alert>}

      <div className="flex justify-end">
        <button className="btn btn-primary" onClick={pagar} disabled={loading}>
          {loading ? <Loader label="Procesando pago, generando voucher..." /> : "Confirmar y Pagar"}
        </button>
      </div>

      <p className="text-xs text-slate-500">* Frontend simulado. En producción, orquestado por n8n/backend.</p>
    </div>
  );
}
