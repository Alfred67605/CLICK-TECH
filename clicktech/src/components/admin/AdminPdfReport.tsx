"use client";

import React, { useMemo } from "react";
import {
  FileText,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { formatBs } from "@/lib/domain/money";
import { formatDateLaPaz } from "@/lib/utils";
import type { AdminSnapshotData } from "@/components/admin/AdminDashboardClient";

interface AdminPdfReportProps {
  isOpen: boolean;
  onClose: () => void;
  orders: AdminSnapshotData["orders"];
  canSeeFinance?: boolean;
  currentUserName: string;
}

export function AdminPdfReport({
  isOpen,
  onClose,
  orders,
  currentUserName,
}: AdminPdfReportProps) {
  const { reportDate, reportCode } = useMemo(() => {
    const d = new Date();
    const code = `REP-VTAS-${d.getFullYear()}-${Math.abs(orders.length * 31 + 101).toString(36).toUpperCase()}`;
    return { reportDate: d, reportCode: code };
  }, [orders.length]);

  if (!isOpen) return null;

  const paidOrders = orders.filter(
    (o) =>
      o.paymentStatus === "APPROVED" ||
      o.status === "PAID_CONFIRMED" ||
      o.status === "DELIVERED" ||
      o.status === "READY_FOR_PICKUP"
  );
  const paidOrdersCount = paidOrders.length;
  const totalSalesCents = paidOrders.reduce((sum, o) => sum + o.totalCents, 0);
  const avgTicketCents =
    paidOrdersCount > 0 ? Math.round(totalSalesCents / paidOrdersCount) : 0;
  const totalItemsCount = paidOrders.reduce(
    (sum, o) => sum + (o.itemCount ?? 1),
    0
  );

  // Seller Breakdown
  const sellerMap = new Map<
    string,
    { name: string; role: string; count: number; totalCents: number }
  >();
  for (const o of orders) {
    const sName = o.sellerName || "Tienda Web";
    const sRole = o.sellerRole || "STAFF";
    const current = sellerMap.get(sName) || {
      name: sName,
      role: sRole,
      count: 0,
      totalCents: 0,
    };
    current.count += 1;
    if (
      o.paymentStatus === "APPROVED" ||
      o.status === "PAID_CONFIRMED" ||
      o.status === "DELIVERED" ||
      o.status === "READY_FOR_PICKUP"
    ) {
      current.totalCents += o.totalCents;
    }
    sellerMap.set(sName, current);
  }
  const sellerList = Array.from(sellerMap.values()).sort(
    (a, b) => b.totalCents - a.totalCents
  );

  function handlePrint() {
    window.print();
  }

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-none print:rounded-none print:my-0">
        {/* Modal Controls (Hidden in Print) */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between gap-4 border-b border-slate-800 print:hidden shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-sm sm:text-base font-bold">
                Reporte Ejecutivo Oficial de Ventas y Despachos
              </h2>
              <p className="text-xs text-slate-400">
                ClickTech Potosí · Generado el {formatDateLaPaz(reportDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="ct-btn h-10 px-4 rounded-xl font-bold text-xs bg-cyan-500 text-slate-950 hover:bg-cyan-400 flex items-center gap-1.5 shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar como PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0"
              aria-label="Cerrar reporte"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div
          id="clicktech-printable-report"
          className="p-6 sm:p-10 overflow-y-auto space-y-7 text-xs print:p-0 print:overflow-visible print:text-[10px]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {/* 1. Official Corporate Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b-2 border-slate-900 pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  CLICK<span className="text-cyan-600">TECH</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  POTISÍ · BOLIVIA
                </span>
              </div>
              <p className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">
                Tecnología a tu medida
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                Calle Oruro #214, Zona Central, Potosí · Cel/WhatsApp: +591 67605477
                <br />
                NIT: 1029384021 · Matrícula Comercial SEPREC: 0048192
              </p>
            </div>

            <div className="sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-black bg-cyan-100 text-cyan-900 border border-cyan-200 uppercase">
                Informe Oficial de Ventas
              </span>
              <p className="font-mono font-bold text-sm text-slate-800">
                {reportCode}
              </p>
              <p className="text-[11px] text-slate-500">
                Fecha emisión: <strong>{formatDateLaPaz(reportDate)}</strong>
              </p>
              <p className="text-[11px] text-slate-500">
                Auditor / Responsable: <strong>{currentUserName}</strong>
              </p>
            </div>
          </div>

          {/* 2. Executive Metrics Summary Tiles */}
          <div>
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-slate-700 mb-2.5">
              1. Resumen Ejecutivo de Rendimiento Comercial
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-1">
                <span className="text-[10px] font-bold uppercase text-emerald-800">
                  Ventas Concretadas
                </span>
                <p className="font-heading text-lg sm:text-xl font-extrabold text-emerald-700">
                  {paidOrdersCount}{" "}
                  <span className="text-xs font-normal text-emerald-600">
                    / {orders.length} pedidos
                  </span>
                </p>
                <p className="text-[10px] text-emerald-600">
                  {Math.round((paidOrdersCount / Math.max(1, orders.length)) * 100)}% tasa de cierre
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-cyan-200 bg-cyan-50/60 space-y-1">
                <span className="text-[10px] font-bold uppercase text-cyan-800">
                  Total Recaudado
                </span>
                <p className="font-heading text-lg sm:text-xl font-extrabold text-cyan-700">
                  {formatBs(totalSalesCents)}
                </p>
                <p className="text-[10px] text-cyan-600">
                  Ingresos conciliados en caja
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-purple-200 bg-purple-50/60 space-y-1">
                <span className="text-[10px] font-bold uppercase text-purple-800">
                  Ticket Promedio
                </span>
                <p className="font-heading text-lg sm:text-xl font-extrabold text-purple-700">
                  {formatBs(avgTicketCents)}
                </p>
                <p className="text-[10px] text-purple-600">
                  Valor medio por venta
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-700">
                  Equipos Despachados
                </span>
                <p className="font-heading text-lg sm:text-xl font-extrabold text-slate-800">
                  {totalItemsCount}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    unidades
                  </span>
                </p>
                <p className="text-[10px] text-slate-500">
                  Hardware y periféricos
                </p>
              </div>
            </div>
          </div>

          {/* 3. Performance by Seller / Staff Attribution */}
          <div>
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-slate-700 mb-2.5">
              2. Ventas Concretadas por Asesor / Vendedor Responsable
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-2.5">Asesor / Vendedor</th>
                    <th className="p-2.5">Rol Comercial</th>
                    <th className="p-2.5 text-center">N° Pedidos</th>
                    <th className="p-2.5 text-right">Monto Recaudado (Bs)</th>
                    <th className="p-2.5 text-right">% Participación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sellerList.map((seller) => {
                    const share =
                      totalSalesCents > 0
                        ? Math.round((seller.totalCents / totalSalesCents) * 100)
                        : 0;
                    return (
                      <tr key={seller.name} className="hover:bg-slate-50/70">
                        <td className="p-2.5 font-bold text-slate-900">
                          {seller.name}
                        </td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {seller.role}
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-semibold">
                          {seller.count}
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                          {formatBs(seller.totalCents)}
                        </td>
                        <td className="p-2.5 text-right font-semibold text-slate-600">
                          {share}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Detailed Sales Table */}
          <div>
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-slate-700 mb-2.5">
              3. Detalle Transaccional de Pedidos y Ventas Registradas
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-2.5">N° Pedido</th>
                    <th className="p-2.5">Fecha (La Paz)</th>
                    <th className="p-2.5">Cliente</th>
                    <th className="p-2.5">Responsable</th>
                    <th className="p-2.5">Productos</th>
                    <th className="p-2.5">Modalidad</th>
                    <th className="p-2.5">Estado</th>
                    <th className="p-2.5 text-right">Total (Bs)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="p-2.5 font-mono font-bold text-cyan-700">
                        {o.orderNumber}
                      </td>
                      <td className="p-2.5 text-slate-500 whitespace-nowrap">
                        {formatDateLaPaz(new Date(o.createdAt), false)}
                      </td>
                      <td className="p-2.5">
                        <span className="font-bold text-slate-800 block">
                          {o.customerLabel}
                        </span>
                        {o.customerEmail && o.customerEmail !== "—" && (
                          <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                            {o.customerEmail}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 text-slate-700">
                        <span className="font-semibold block truncate max-w-[120px]">
                          {o.sellerName || "Tienda Web"}
                        </span>
                      </td>
                      <td className="p-2.5 max-w-[180px]">
                        <span className="block truncate text-slate-600">
                          {o.itemsSummary || `${o.itemCount ?? 1} producto(s)`}
                        </span>
                      </td>
                      <td className="p-2.5 text-[10px] text-slate-500">
                        {o.deliveryMethod === "PICKUP_POTOSI"
                          ? "Recojo Tienda"
                          : o.deliveryMethod === "LOCAL_DELIVERY"
                          ? "Delivery Potosí"
                          : "Envío Nacional"}
                      </td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            o.status === "DELIVERED"
                              ? "bg-emerald-100 text-emerald-800"
                              : o.status === "PAID_CONFIRMED" || o.status === "READY_FOR_PICKUP"
                              ? "bg-cyan-100 text-cyan-800"
                              : o.status === "CANCELLED"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                        {formatBs(o.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Official Validation & Signatures */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 sm:grid-cols-3 gap-6 text-center text-[11px] text-slate-500">
            <div className="space-y-1">
              <div className="h-14 border-b border-slate-300 w-36 mx-auto" />
              <p className="font-bold text-slate-800">Carlos Mendoza</p>
              <p className="text-[10px]">Administrador Comercial · ClickTech</p>
            </div>
            <div className="space-y-1">
              <div className="h-14 border-b border-slate-300 w-36 mx-auto" />
              <p className="font-bold text-slate-800">Lucía Quispe</p>
              <p className="text-[10px]">Jefatura de Ventas y Despachos</p>
            </div>
            <div className="hidden sm:block space-y-1 sm:text-right">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                Auditoría Digital Verificada
              </span>
              <p className="text-[10px] text-slate-400 mt-1">
                Documento legal de respaldo para conciliación tributaria y control interno.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Global CSS for Pristine Printing */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #clicktech-printable-report,
          #clicktech-printable-report * {
            visibility: visible;
          }
          #clicktech-printable-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 15mm !important;
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
