"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  Eye,
  LineChart,
  Search,
  ShoppingBag,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBs } from "@/lib/domain/money";
import { formatDateLaPaz } from "@/lib/utils";
import { useUISound } from "@/hooks/useUISound";

export interface FrequentCustomerOrder {
  id: string;
  orderNumber: string;
  totalCents: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  itemsSummary: string;
}

export interface FrequentCustomerSummary {
  key: string;
  name: string;
  email: string;
  phone: string | null;
  ordersCount: number;
  paidOrdersCount: number;
  servicesCount: number;
  totalSpentCents: number;
  lastOrderAt: string | null;
  tier: "VIP" | "Frecuente" | "Nuevo";
  recentOrders: FrequentCustomerOrder[];
}

export interface AdminCustomerAnalyticsData {
  totalOrdersCount: number;
  paidOrdersCount: number;
  totalRevenueCents: number;
  avgTicketCents: number;
  repeatCustomersCount: number;
  repeatRatePct: number;
  gaMeasurementId: string | null;
  topCategories: Array<{ name: string; count: number }>;
  frequentCustomers: FrequentCustomerSummary[];
}

const CHART_COLORS = ["#00E5FF", "#38BDF8", "#8B5CF6", "#A855F7", "#10B981", "#F59E0B"];

export function AdminCustomerAnalytics({
  analytics,
}: {
  analytics: AdminCustomerAnalyticsData;
}) {
  const { playClick, playTransition } = useUISound();
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"ALL" | "VIP" | "Frecuente" | "Nuevo">("ALL");
  const [selectedCustomer, setSelectedCustomer] = useState<FrequentCustomerSummary | null>(null);

  useEffect(() => {
    if (!selectedCustomer) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedCustomer(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCustomer]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return analytics.frequentCustomers.filter((c) => {
      if (tierFilter !== "ALL" && c.tier !== tierFilter) return false;
      if (!q) return true;
      return `${c.name} ${c.email} ${c.phone ?? ""}`.toLowerCase().includes(q);
    });
  }, [analytics.frequentCustomers, search, tierFilter]);

  const topCustomersChart = useMemo(
    () =>
      analytics.frequentCustomers.slice(0, 6).map((c) => ({
        name: c.name.split(" ")[0],
        pedidos: c.ordersCount,
        totalBs: Math.round(c.totalSpentCents / 100),
      })),
    [analytics.frequentCustomers]
  );

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total de compras",
            value: String(analytics.totalOrdersCount),
            sub: `${analytics.paidOrdersCount} aprobadas`,
            icon: ShoppingBag,
            color: "#38BDF8",
          },
          {
            label: "Facturación acumulada",
            value: formatBs(analytics.totalRevenueCents),
            sub: "Pedidos registrados en sistema",
            icon: TrendingUp,
            color: "#10B981",
          },
          {
            label: "Ticket promedio",
            value: formatBs(analytics.avgTicketCents),
            sub: "Promedio por orden emitida",
            icon: BarChart3,
            color: "#8B5CF6",
          },
          {
            label: "Clientes frecuentes",
            value: `${analytics.repeatCustomersCount}`,
            sub: `${analytics.repeatRatePct}% tasa de recompra`,
            icon: Award,
            color: "#F59E0B",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="admin-stagger-item rounded-[20px] border p-5 space-y-2"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4" style={{ color: kpi.color }} />
              </div>
              <p className="font-display text-2xl font-extrabold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {kpi.value}
              </p>
              <p className="text-[11px] font-medium" style={{ color: kpi.color }}>
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row: Top Frequent Customers + Google Analytics 4 (GA4) Telemetry Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className="lg:col-span-7 admin-stagger-item rounded-[20px] border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading font-bold text-sm flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: "var(--accent-cyan)" }} />
                Top Clientes Frecuentes (Compras Realizadas)
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Ranking real basado en órdenes y monto acumulado en Bolivianos (Bs).
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            {topCustomersChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCustomersChart} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                  <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0a0f1d",
                      border: "1px solid rgba(56,189,248,0.4)",
                      borderRadius: "12px",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="pedidos" name="Compras" radius={[8, 8, 0, 0]}>
                    {topCustomersChart.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: "var(--text-muted)" }}>
                Aún no hay suficientes compras registradas.
              </div>
            )}
          </div>
        </div>

        {/* Google Analytics 4 (GA4) & ClickTech Conversion Telemetry Panel */}
        <div
          className="lg:col-span-5 admin-stagger-item rounded-[20px] border p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--accent-cyan-soft)",
                    borderColor: "var(--border-strong)",
                    color: "var(--accent-cyan)",
                  }}
                >
                  <LineChart className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-sm">Google Analytics 4 (GA4)</h2>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Analítica web y embudo de conversión e-commerce
                  </p>
                </div>
              </div>
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0"
                style={
                  analytics.gaMeasurementId
                    ? {
                        backgroundColor: "rgba(16, 185, 129, 0.14)",
                        borderColor: "rgba(16, 185, 129, 0.4)",
                        color: "var(--status-ok)",
                      }
                    : {
                        backgroundColor: "rgba(245, 158, 11, 0.14)",
                        borderColor: "rgba(245, 158, 11, 0.4)",
                        color: "var(--status-warn)",
                      }
                }
              >
                {analytics.gaMeasurementId ? `Activo (${analytics.gaMeasurementId})` : "Modo Telemetría Local"}
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              ClickTech está preparado para enviar eventos estándar de comercio electrónico a{" "}
              <strong>Google Analytics 4</strong> en cuanto definas{" "}
              <code className="px-1.5 py-0.5 rounded border text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
                NEXT_PUBLIC_GA_MEASUREMENT_ID
              </code>{" "}
              (formato <code>G-XXXXXXXXXX</code>), sin perder trazabilidad interna en PostgreSQL.
            </p>

            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Eventos GA4 integrados en el embudo:
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {[
                  { event: "view_item", desc: "Vistas de ficha técnica" },
                  { event: "add_to_cart", desc: "Productos al carrito" },
                  { event: "begin_checkout", desc: "Inicio de 3 pasos" },
                  { event: "purchase", desc: "Órdenes confirmadas" },
                ].map((ev) => (
                  <div
                    key={ev.event}
                    className="rounded-xl border p-2.5 flex items-start gap-2"
                    style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)" }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--accent-cyan)" }} />
                    <div className="min-w-0">
                      <code className="font-bold block truncate" style={{ color: "var(--text-primary)" }}>
                        {ev.event}
                      </code>
                      <span className="block truncate" style={{ color: "var(--text-muted)" }}>
                        {ev.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {analytics.topCategories.length > 0 && (
            <div className="border-t pt-3 space-y-2" style={{ borderColor: "var(--border-subtle)" }}>
              <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <Activity className="w-3.5 h-3.5" style={{ color: "var(--accent-purple)" }} />
                Categorías más compradas:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analytics.topCategories.slice(0, 5).map((cat) => (
                  <span
                    key={cat.name}
                    className="px-2.5 py-1 rounded-full border text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--bg-chassis)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {cat.name}: <strong>{cat.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Frequent Customers Table */}
      <div
        className="admin-stagger-item rounded-[20px] border p-5 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-sm">
              Historial de Compras por Cliente y Recurrencia
            </h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Identifica clientes VIP / frecuentes y abre el detalle completo de sus pedidos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente o correo..."
                className="h-9 pl-8 pr-3 rounded-xl border text-xs w-52"
                style={{
                  backgroundColor: "var(--bg-chassis)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            {(["ALL", "VIP", "Frecuente", "Nuevo"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  playClick();
                  setTierFilter(tier);
                }}
                className="ct-btn h-9 px-3 rounded-xl border text-xs font-bold"
                style={
                  tierFilter === tier
                    ? {
                        backgroundColor: "var(--accent-cyan)",
                        borderColor: "var(--accent-cyan)",
                        color: "var(--accent-cyan-ink)",
                      }
                    : {
                        backgroundColor: "var(--bg-chassis)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-secondary)",
                      }
                }
              >
                {tier === "ALL" ? "Todos" : tier}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                <th className="p-3">Cliente</th>
                <th className="p-3">Nivel</th>
                <th className="p-3">Compras</th>
                <th className="p-3">Servicios</th>
                <th className="p-3">Total Gastado</th>
                <th className="p-3">Última Compra</th>
                <th className="p-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {filteredCustomers.map((c) => (
                <tr key={c.key}>
                  <td className="p-3">
                    <p className="font-bold" style={{ color: "var(--text-primary)" }}>{c.name}</p>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {c.email} {c.phone ? `· ${c.phone}` : ""}
                    </p>
                  </td>
                  <td className="p-3">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                      style={
                        c.tier === "VIP"
                          ? {
                              backgroundColor: "rgba(245, 158, 11, 0.14)",
                              borderColor: "rgba(245, 158, 11, 0.45)",
                              color: "#F59E0B",
                            }
                          : c.tier === "Frecuente"
                          ? {
                              backgroundColor: "var(--accent-cyan-soft)",
                              borderColor: "var(--border-strong)",
                              color: "var(--accent-cyan)",
                            }
                          : {
                              backgroundColor: "var(--bg-chassis)",
                              borderColor: "var(--border-subtle)",
                              color: "var(--text-muted)",
                            }
                      }
                    >
                      {c.tier}
                    </span>
                  </td>
                  <td className="p-3 font-bold tabular-nums">{c.ordersCount}</td>
                  <td className="p-3 tabular-nums">{c.servicesCount}</td>
                  <td className="p-3 font-extrabold tabular-nums" style={{ color: "var(--accent-cyan)" }}>
                    {formatBs(c.totalSpentCents)}
                  </td>
                  <td className="p-3 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {c.lastOrderAt ? formatDateLaPaz(c.lastOrderAt) : "Sin compras"}
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => {
                        playTransition();
                        setSelectedCustomer(c);
                      }}
                      className="ct-btn px-3 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1"
                      style={{
                        borderColor: "var(--border-strong)",
                        backgroundColor: "var(--accent-cyan-soft)",
                        color: "var(--accent-cyan)",
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Ver compras
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Purchase History Overlay Modal */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Compras de ${selectedCustomer.name}`}
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setSelectedCustomer(null)}
          />
          <div
            className="relative z-10 w-full max-w-2xl rounded-2xl border p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--accent-cyan)" }}>
                  Historial Detallado · Nivel {selectedCustomer.tier}
                </span>
                <h3 className="font-display text-lg font-bold">{selectedCustomer.name}</h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {selectedCustomer.email} · {selectedCustomer.ordersCount} compras ({formatBs(selectedCustomer.totalSpentCents)})
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar detalle de compras"
                onClick={() => setSelectedCustomer(null)}
                className="ct-btn w-8 h-8 rounded-lg border flex items-center justify-center"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedCustomer.recentOrders.length === 0 ? (
              <p className="text-xs py-4 text-center" style={{ color: "var(--text-muted)" }}>
                Este cliente aún no registra órdenes de compra en el sistema.
              </p>
            ) : (
              <div className="space-y-2.5">
                {selectedCustomer.recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-mono font-bold" style={{ color: "var(--accent-cyan)" }}>
                        {ord.orderNumber} · {formatDateLaPaz(ord.createdAt)}
                      </p>
                      <p className="truncate" style={{ color: "var(--text-secondary)" }}>
                        {ord.itemsSummary || "Equipos ClickTech"}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="font-display font-extrabold text-sm tabular-nums">
                        {formatBs(ord.totalCents)}
                      </p>
                      <p className="text-[10px] uppercase font-semibold" style={{ color: "var(--text-muted)" }}>
                        {ord.status} · {ord.paymentStatus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
