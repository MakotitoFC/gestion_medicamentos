import jsPDF from "jspdf";
import autoTable, { RowInput } from "jspdf-autotable";

// Identidad visual (ajústalo a tu marca)
const BRAND = {
  name: "Farmacia Inteligente",
  ruc: "RUC 12345678900",
  address: "Av. Salud 123, Lima, Perú",
  phone: "+51 999 999 999",
  email: "ventas@farmacia.pe",
  website: "www.farmacia.pe",
  primary: "#0ea5e9", // sky-500
  dark: "#0f172a",    // slate-900
  light: "#f8fafc",   // slate-50
};

// Util: Encabezado corporativo
function drawHeader(doc: jsPDF, title: string, subtitle?: string) {
  doc.setFillColor(BRAND.primary);
  doc.rect(0, 0, 210, 28, "F"); // barra superior color
  doc.setTextColor("#ffffff");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(BRAND.name, 14, 16);
  doc.setFontSize(10);
  doc.text(`${BRAND.ruc}  |  ${BRAND.address}`, 14, 22);
  doc.text(`${BRAND.phone}  |  ${BRAND.email}  |  ${BRAND.website}`, 14, 26);

  doc.setTextColor(BRAND.dark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, 14, 40);
  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(subtitle, 14, 46);
  }

  // línea divisoria
  doc.setDrawColor("#e2e8f0");
  doc.line(14, 50, 196, 50);
}

// Util: Pie de página con numeración
function drawFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor("#64748b"); // slate-500
    doc.text(`Documento generado por ${BRAND.name}`, 14, 290);
    doc.text(`Página ${i} de ${pageCount}`, 196, 290, { align: "right" });
  }
}

// ---- ADMIN: Reporte Ejecutivo ----
export function generateAdminReportPDF(input: {
  fecha?: Date;
  ventas: Array<{ mes: string; ventas: number; ingresos: number }>;
  pedidos: Array<{ id: number; fecha: string; cliente: string; total: number; estado: string }>;
  inventario: Array<{ id: number; nombre: string; stock: number }>;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const fecha = input.fecha ?? new Date();

  drawHeader(doc, "Reporte Ejecutivo de Ventas", `Fecha: ${fecha.toLocaleString()}`);

  // KPIs
  const totalVentas = input.ventas.reduce((a, v) => a + v.ventas, 0);
  const totalIngresos = input.ventas.reduce((a, v) => a + v.ingresos, 0);
  const pedidosCount = input.pedidos.length;

  doc.setFontSize(12);
  doc.setTextColor(BRAND.dark);
  doc.text("Resumen", 14, 60);
  doc.setFontSize(10);
  doc.setDrawColor("#e2e8f0");
  doc.roundedRect(14, 64, 182, 24, 2, 2);
  doc.text(`Ventas (unid.): ${totalVentas}`, 20, 74);
  doc.text(`Ingresos (S/): ${totalIngresos.toFixed(2)}`, 20, 82);
  doc.text(`Pedidos registrados: ${pedidosCount}`, 120, 74);

  // Tabla de Ventas por Mes
  autoTable(doc, {
    startY: 94,
    head: [["Mes", "Ventas (unid.)", "Ingresos (S/)"]],
    body: input.ventas.map((v) => [v.mes, `${v.ventas}`, `${v.ingresos.toFixed(2)}`]) as RowInput[],
    styles: { fontSize: 9 },
    headStyles: { fillColor: BRAND.primary },
    alternateRowStyles: { fillColor: "#f1f5f9" },
    margin: { left: 14, right: 14 },
  });

  // Nueva página: pedidos recientes
  doc.addPage();
  drawHeader(doc, "Pedidos Recientes");
  autoTable(doc, {
    startY: 60,
    head: [["#Pedido", "Fecha", "Cliente", "Total (S/)", "Estado"]],
    body: input.pedidos.map((p) => [`#${p.id}`, p.fecha, p.cliente, p.total.toFixed(2), p.estado]) as RowInput[],
    styles: { fontSize: 9 },
    headStyles: { fillColor: BRAND.primary },
    alternateRowStyles: { fillColor: "#f1f5f9" },
    margin: { left: 14, right: 14 },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 36 },
      2: { cellWidth: 60 },
      3: { halign: "right" },
      4: { halign: "center" },
    },
  });

  // Inventario
  doc.addPage();
  drawHeader(doc, "Estado de Inventario");
  autoTable(doc, {
    startY: 60,
    head: [["Código", "Medicamento", "Stock"]],
    body: input.inventario.map((s) => [s.id, s.nombre, s.stock]) as RowInput[],
    styles: { fontSize: 9 },
    headStyles: { fillColor: BRAND.primary },
    alternateRowStyles: { fillColor: "#f1f5f9" },
    margin: { left: 14, right: 14 },
    columnStyles: { 2: { halign: "right" } },
  });

  // Observaciones / firmantes
  const y = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 10 : 260;
  doc.setFontSize(9);
  doc.setTextColor("#475569");
  doc.text("Observaciones:", 14, y);
  doc.text("- Documento informativo. Para control interno.", 20, y + 6);
  doc.text("- Generado automáticamente por el sistema frontend (demo).", 20, y + 12);

  drawFooter(doc);
  doc.save("reporte_ejecutivo.pdf");
}

// ---- CLIENTE: Voucher Profesional con QR ----
export function generateCustomerVoucherPDF(voucher: {
  pedidoId: number;
  total: number;
  transaccion: string;
  fecha: string;
  envio: { direccion: string; referencia?: string; telefono: string };
  items: Array<{ id: number; nombre: string; cantidad: number; precio: number }>;
  qrDataUrl: string; // QR ya generado fuera
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  drawHeader(doc, "Voucher de Compra", `Pedido #${voucher.pedidoId}  ·  Transacción: ${voucher.transaccion}`);

  // Datos del cliente / envío (panel)
  doc.setFontSize(11);
  doc.setTextColor(BRAND.dark);
  doc.text("Datos de envío", 14, 60);
  doc.setDrawColor("#e2e8f0");
  doc.roundedRect(14, 64, 110, 30, 2, 2);
  doc.setFontSize(10);
  doc.text(`Dirección: ${voucher.envio.direccion}`, 20, 74);
  if (voucher.envio.referencia) doc.text(`Referencia: ${voucher.envio.referencia}`, 20, 80);
  doc.text(`Teléfono: ${voucher.envio.telefono}`, 20, 86);

  // QR a la derecha
  if (voucher.qrDataUrl) {
    doc.addImage(voucher.qrDataUrl, "PNG", 150, 64, 45, 45);
    doc.setFontSize(8);
    doc.setTextColor("#64748b");
    doc.text("Escanea para validar el voucher", 172, 112, { align: "center" });
  }

  // Tabla de ítems
  autoTable(doc, {
    startY: 118,
    head: [["Código", "Medicamento", "Cant.", "P. Unit (S/)", "Subtotal (S/)"]],
    body: voucher.items.map((it) => [
      it.id,
      it.nombre,
      it.cantidad,
      it.precio.toFixed(2),
      (it.precio * it.cantidad).toFixed(2),
    ]) as RowInput[],
    styles: { fontSize: 9 },
    headStyles: { fillColor: BRAND.primary },
    alternateRowStyles: { fillColor: "#f1f5f9" },
    margin: { left: 14, right: 14 },
    columnStyles: {
      2: { halign: "center", cellWidth: 18 },
      3: { halign: "right", cellWidth: 30 },
      4: { halign: "right", cellWidth: 30 },
    },
    foot: [
      [
        { content: "TOTAL (S/)", colSpan: 4, styles: { halign: "right", fontStyle: "bold" } },
        { content: voucher.total.toFixed(2), styles: { halign: "right", fontStyle: "bold" } },
      ],
    ],
    footStyles: { fillColor: "#e2e8f0", textColor: BRAND.dark },
  });

  // Términos y sello
  const y = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : 260;
  doc.setFontSize(9);
  doc.setTextColor("#475569");
  doc.text("Términos:", 14, y);
  doc.text("— Este voucher es válido como comprobante de compra y para seguimiento del envío.", 20, y + 6);
  doc.text("— Ante cualquier consulta, comuníquese con soporte al cliente.", 20, y + 12);

  // Sello / firma (simulado)
  doc.setDrawColor("#94a3b8");
  doc.roundedRect(150, y - 2, 46, 22, 2, 2);
  doc.setFontSize(10);
  doc.setTextColor("#0f172a");
  doc.text("SELLADO DIGITAL", 173, y + 8, { align: "center" });
  doc.setFontSize(8);
  doc.setTextColor("#64748b");
  doc.text(`Fecha: ${new Date(voucher.fecha).toLocaleString()}`, 173, y + 14, { align: "center" });

  drawFooter(doc);
  doc.save(`voucher_${voucher.pedidoId}.pdf`);
}
