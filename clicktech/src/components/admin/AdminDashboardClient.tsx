"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Edit,
  FileText,
  Plus,
  Printer,
  Search,
  ShoppingBag,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { formatBs } from "@/lib/domain/money";
import { formatDateLaPaz } from "@/lib/utils";
import {
  ALLOWED_SERVICE_TRANSITIONS,
  SERVICE_STATUS_LABELS,
} from "@/lib/domain/service-rules";
import { ADMIN_NAV_ITEMS, type AdminTab } from "@/components/admin/admin-nav";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminViewTransition } from "@/components/admin/AdminViewTransition";
import { AdminKpiCard } from "@/components/admin/AdminKpiCard";
import { AdminAnalyticsCharts } from "@/components/admin/AdminAnalyticsCharts";
import {
  AdminCustomerAnalytics,
  type AdminCustomerAnalyticsData,
} from "@/components/admin/AdminCustomerAnalytics";
import { AdminPdfReport } from "@/components/admin/AdminPdfReport";
import type { Role, ServiceOrderStatus } from "@prisma/client";

export interface AdminSnapshotData {
  currentUser: { id: string; name: string; email: string; role: Role };
  canSeeFinance: boolean;
  isAdmin: boolean;
  kpis: {
    salesCollectedCents?: number;
    pendingOrdersCount: number;
    activeServicesCount: number;
    lowStockCount: number;
    openQuotesCount: number;
  };
  categories: Array<{ id: string; name: string }>;
  brands: Array<{ id: string; name: string }>;
  suppliers: Array<{ id: string; name: string }>;
  products: Array<{
    id: string;
    sku: string;
    slug: string;
    name: string;
    model: string;
    description: string;
    categoryId: string;
    brandId: string;
    categoryName: string;
    brandName: string;
    priceCents: number;
    promoPriceCents: number | null;
    promoLabel: string | null;
    warrantyMonths: number | null;
    costCents?: number;
    stockOnHand: number;
    stockReserved: number;
    stockAvailable: number;
    minStockAlert: number;
    isPublished: boolean;
    isFeatured: boolean;
    imageUrl: string | null;
    isIllustrative: boolean;
  }>;
  movements: Array<{
    id: string;
    sku: string;
    productName: string;
    type: string;
    quantityDelta: number;
    stockOnHandAfter: number;
    reason: string;
    createdAt: string;
  }>;
  reservations: Array<{
    id: string;
    orderNumber: string;
    sku: string;
    quantity: number;
    status: string;
    expiresAt: string;
  }>;
  returns: Array<{
    id: string;
    orderNumber: string;
    productName: string;
    quantity: number;
    reason: string;
    physicalValidationStatus: string;
  }>;
  purchaseOrders: Array<{
    id: string;
    code: string;
    supplierName: string;
    status: string;
    totalCostCents?: number;
    createdAt: string;
    items: Array<{
      id: string;
      skuSnapshot: string;
      productNameSnapshot: string;
      orderedQty: number;
      receivedQty: number;
    }>;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    customerLabel: string;
    customerEmail?: string;
    customerPhone?: string | null;
    sellerName?: string;
    sellerRole?: string;
    itemCount?: number;
    itemsSummary?: string;
    firstProductImage?: string | null;
    status: string;
    paymentStatus: string;
    paymentMethod?: string;
    deliveryMethod: string;
    deliveryStatus: string;
    totalCents: number;
    createdAt: string;
    categoriesInOrder: string[];
  }>;
  payments: Array<{
    id: string;
    orderId: string;
    orderNumber: string;
    method: string;
    amountCents: number;
    status: string;
    referenceNumber: string | null;
    proofFilePath: string | null;
    isLateSubmission: boolean;
    reviewNotes: string | null;
    createdAt: string;
  }>;
  quotes: Array<{
    id: string;
    quoteNumber: string;
    type: string;
    customerName: string;
    companyName: string | null;
    status: string;
    currentVersion: number;
    totalCents: number;
    validUntil: string;
  }>;
  serviceOrders: Array<{
    id: string;
    ticketNumber: string;
    customerName: string;
    serviceName: string;
    deviceBrandModel: string;
    status: ServiceOrderStatus;
    diagnosisReport: string | null;
    internalNotes: string | null;
    laborCents: number;
    partsTotalCents: number;
    totalApprovedCents: number;
    activeQuoteVersion: number | null;
    createdAt: string;
  }>;
  customers: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    ordersCount: number;
    servicesCount: number;
  }>;
  warrantyClaims: Array<{
    id: string;
    warrantyCode: string;
    itemLabel: string;
    customerName: string;
    description: string;
    status: string;
  }>;
  consultations: Array<{
    id: string;
    customerName: string;
    subject: string;
    status: string;
    lastMessage: string;
  }>;
  configs: Array<{
    key: string;
    valueJson: Record<string, unknown>;
    isPendingRealData: boolean;
    description: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorName: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
  }>;
  analytics: AdminCustomerAnalyticsData;
}

export function AdminDashboardClient({
  data,
  initialTab,
}: {
  data: AdminSnapshotData;
  initialTab?: string;
}) {
  const router = useRouter();
  const { notify } = useStore();
  const { playTransition, playSuccess, playError } = useUISound();
  const defaultTab: AdminTab = useMemo(() => {
    if (data.currentUser.role === "TECH") return "servicios";
    if (
      initialTab &&
      ADMIN_NAV_ITEMS.some(
        (i) => i.id === initialTab && (data.currentUser.role !== "TECH" || !i.hideForTech) && (!i.adminOnly || data.isAdmin)
      )
    ) {
      return initialTab as AdminTab;
    }
    return "resumen";
  }, [data.currentUser.role, data.isAdmin, initialTab]);

  const [tab, setTab] = useState<AdminTab>(defaultTab);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setTab(defaultTab));
    return () => cancelAnimationFrame(frame);
  }, [defaultTab]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Product Search & Edit Modal state
  const [prodQuery, setProdQuery] = useState("");
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editModel, setEditModel] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editBrandId, setEditBrandId] = useState("");
  const [editPriceBs, setEditPriceBs] = useState("");
  const [editPromoBs, setEditPromoBs] = useState("");
  const [editPromoLabel, setEditPromoLabel] = useState("");
  const [editCostBs, setEditCostBs] = useState("");
  const [editStockOnHand, setEditStockOnHand] = useState("");
  const [editMinStockAlert, setEditMinStockAlert] = useState("");
  const [editWarrantyMonths, setEditWarrantyMonths] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsPublished, setEditIsPublished] = useState(true);
  const [editIsFeatured, setEditIsFeatured] = useState(false);

  // Sales & Orders Filter + PDF Report State
  const [pdfReportOpen, setPdfReportOpen] = useState(false);
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [orderSellerFilter, setOrderSellerFilter] = useState("ALL");

  const paidOrders = useMemo(() => {
    return data.orders.filter(
      (o) =>
        o.paymentStatus === "APPROVED" ||
        o.status === "PAID_CONFIRMED" ||
        o.status === "DELIVERED" ||
        o.status === "READY_FOR_PICKUP"
    );
  }, [data.orders]);

  const totalSalesCollectedCents = useMemo(() => {
    return paidOrders.reduce((sum, o) => sum + o.totalCents, 0);
  }, [paidOrders]);

  const sellerStats = useMemo(() => {
    const map = new Map<string, { name: string; role: string; count: number; totalCents: number }>();
    for (const o of data.orders) {
      const sName = o.sellerName || "Tienda Web";
      const sRole = o.sellerRole || "STAFF";
      const existing = map.get(sName) || { name: sName, role: sRole, count: 0, totalCents: 0 };
      existing.count += 1;
      if (
        o.paymentStatus === "APPROVED" ||
        o.status === "PAID_CONFIRMED" ||
        o.status === "DELIVERED" ||
        o.status === "READY_FOR_PICKUP"
      ) {
        existing.totalCents += o.totalCents;
      }
      map.set(sName, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.totalCents - a.totalCents);
  }, [data.orders]);

  const filteredOrders = useMemo(() => {
    return data.orders.filter((o) => {
      if (orderStatusFilter !== "ALL" && o.status !== orderStatusFilter) return false;
      if (orderSellerFilter !== "ALL" && (o.sellerName || "Tienda Web") !== orderSellerFilter) return false;
      if (!orderSearchQuery.trim()) return true;
      const q = orderSearchQuery.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerLabel.toLowerCase().includes(q) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q)) ||
        (o.sellerName && o.sellerName.toLowerCase().includes(q)) ||
        (o.itemsSummary && o.itemsSummary.toLowerCase().includes(q))
      );
    });
  }, [data.orders, orderStatusFilter, orderSellerFilter, orderSearchQuery]);

  const filteredAdminProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter((p) =>
      `${p.sku} ${p.name} ${p.model} ${p.brandName} ${p.categoryName}`.toLowerCase().includes(q)
    );
  }, [data.products, prodQuery]);

  function openEditProduct(p: AdminSnapshotData["products"][number]) {
    playTransition();
    setEditingProdId(p.id);
    setEditName(p.name);
    setEditModel(p.model);
    setEditCategoryId(p.categoryId);
    setEditBrandId(p.brandId);
    setEditPriceBs(String(Math.round(p.priceCents / 100)));
    setEditPromoBs(p.promoPriceCents ? String(Math.round(p.promoPriceCents / 100)) : "");
    setEditPromoLabel(p.promoLabel ?? "");
    setEditCostBs(p.costCents !== undefined ? String(Math.round(p.costCents / 100)) : "0");
    setEditStockOnHand(String(p.stockOnHand));
    setEditMinStockAlert(String(p.minStockAlert));
    setEditWarrantyMonths(p.warrantyMonths !== null ? String(p.warrantyMonths) : "");
    setEditDescription(p.description);
    setEditIsPublished(p.isPublished);
    setEditIsFeatured(p.isFeatured);
  }

  // Interactive chart drill-down filters on Resumen
  const [periodDays, setPeriodDays] = useState<7 | 30 | 90 | 365>(30);
  const [drillCategory, setDrillCategory] = useState<string | null>(null);
  const [drillServiceStatus, setDrillServiceStatus] = useState<string | null>(null);

  // New Product form
  const [newSku, setNewSku] = useState("");
  const [newName, setNewName] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newCatId, setNewCatId] = useState(data.categories[0]?.id ?? "");
  const [newBrandId, setNewBrandId] = useState(data.brands[0]?.id ?? "");
  const [newCostBs, setNewCostBs] = useState("100");
  const [newPriceBs, setNewPriceBs] = useState("130");
  const newStock = "2";

  // Manual Stock Adjustment
  const [adjProductId, setAdjProductId] = useState(data.products[0]?.id ?? "");
  const [adjDelta, setAdjDelta] = useState("1");
  const [adjReason, setAdjReason] = useState("");

  // New PO form
  const [poSupplierId, setPoSupplierId] = useState(data.suppliers[0]?.id ?? "");
  const [poProductId, setPoProductId] = useState(data.products[0]?.id ?? "");
  const [poQty, setPoQty] = useState("3");
  const poCostBs = "400";

  // Service workshop active order editor
  const [activeServiceId, setActiveServiceId] = useState(data.serviceOrders[0]?.id ?? "");
  const activeService =
    data.serviceOrders.find((s) => s.id === activeServiceId) ?? data.serviceOrders[0] ?? null;
  const [srvNextStatus, setSrvNextStatus] = useState<ServiceOrderStatus>("DIAGNOSIS");
  const [srvPublicMsg, setSrvPublicMsg] = useState("");
  const [srvInternalNote, setSrvInternalNote] = useState("");
  const [srvDiagnosis, setSrvDiagnosis] = useState("");
  const [srvLaborBs, setSrvLaborBs] = useState("150");
  const [srvPartId, setSrvPartId] = useState(data.products[0]?.id ?? "");
  const [srvClosureSummary, setSrvClosureSummary] = useState("");
  const [srvTestsText, setSrvTestsText] = useState(
    "Prueba de encendido y estabilidad térmica; Verificación de SMART SSD; Control de ventilación"
  );

  // Consultation reply
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");

  // Config editor
  const [whatsappInput, setWhatsappInput] = useState(
    String(
      (data.configs.find((c) => c.key === "pending_business_contacts")?.valueJson
        ?.whatsappNumber as string) ?? ""
    )
  );
  const [transferEnabled, setTransferEnabled] = useState(
    data.configs.find((c) => c.key === "payment_settings")?.valueJson?.transferQrEnabled !== false
  );

  const [referenceNowMs, setReferenceNowMs] = useState<number>(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReferenceNowMs(Date.now()));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Computed chart series on Resumen respecting periodDays
  const filteredOrdersInPeriod = useMemo(() => {
    const cutoff = referenceNowMs ? referenceNowMs - periodDays * 86400_000 : 0;
    return data.orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
  }, [data.orders, periodDays, referenceNowMs]);

  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of filteredOrdersInPeriod) {
      if (o.paymentStatus !== "APPROVED") continue;
      for (const cat of o.categoriesInOrder) {
        map.set(cat, (map.get(cat) ?? 0) + o.totalCents);
      }
    }
    return Array.from(map.entries()).map(([category, cents]) => ({ category, cents }));
  }, [filteredOrdersInPeriod]);

  const serviceChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of data.serviceOrders) {
      map.set(s.status, (map.get(s.status) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([status, count]) => ({ status, count }));
  }, [data.serviceOrders]);

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !data.isAdmin) return false;
    if (item.hideForTech && data.currentUser.role === "TECH") return false;
    return true;
  });

  const activeNavItem = visibleNav.find((item) => item.id === tab) ?? visibleNav[0] ?? ADMIN_NAV_ITEMS[0];

  const kpiSparklines = useMemo(() => {
    const approvedSeries = data.orders
      .filter((o) => o.paymentStatus === "APPROVED")
      .slice(0, 10)
      .reverse()
      .map((o) => ({ v: Math.max(1, Math.round(o.totalCents / 100)) }));
    const salesSpark =
      approvedSeries.length >= 2
        ? approvedSeries
        : [{ v: 0 }, ...approvedSeries, { v: Math.max(1, Math.round((data.kpis.salesCollectedCents ?? 0) / 100)) }];

    const ordersSparkRaw = data.orders
      .slice(0, 8)
      .reverse()
      .map((o, idx) => ({
        v: ["PENDING_PAYMENT", "PAYMENT_UNDER_REVIEW"].includes(o.status) ? idx + 2 : Math.max(1, idx),
      }));
    const pendingSpark =
      ordersSparkRaw.length >= 2 ? ordersSparkRaw : [{ v: 1 }, { v: Math.max(1, data.kpis.pendingOrdersCount) }];

    const servicesSparkRaw = data.serviceOrders
      .slice(0, 8)
      .reverse()
      .map((s, idx) => ({
        v: ["DELIVERED", "CANCELLED", "QUOTE_REJECTED"].includes(s.status) ? Math.max(1, idx) : idx + 2,
      }));
    const servicesSpark =
      servicesSparkRaw.length >= 2 ? servicesSparkRaw : [{ v: 1 }, { v: Math.max(1, data.kpis.activeServicesCount) }];

    const stockSparkRaw = data.products
      .slice(0, 8)
      .map((p) => ({ v: Math.max(0, p.stockAvailable) }));
    const stockSpark =
      stockSparkRaw.length >= 2 ? stockSparkRaw : [{ v: 2 }, { v: Math.max(0, data.kpis.lowStockCount) }];

    const quotesSparkRaw = data.quotes
      .slice(0, 8)
      .reverse()
      .map((q) => ({ v: Math.max(1, Math.round(q.totalCents / 100)) }));
    const quotesSpark =
      quotesSparkRaw.length >= 2 ? quotesSparkRaw : [{ v: 1 }, { v: Math.max(1, data.kpis.openQuotesCount) }];

    return { salesSpark, pendingSpark, servicesSpark, stockSpark, quotesSpark };
  }, [data]);

  const kpiDeltas = useMemo(() => {
    const totalOrders = Math.max(1, data.orders.length);
    const approvedCount = data.orders.filter((o) => o.paymentStatus === "APPROVED").length;
    const approvalRate = Math.round((approvedCount / totalOrders) * 100);
    const pendingRate = Math.round((data.kpis.pendingOrdersCount / totalOrders) * 100);
    const serviceTotal = Math.max(1, data.serviceOrders.length);
    const activeServicePct = Math.round((data.kpis.activeServicesCount / serviceTotal) * 100);
    return {
      salesDelta: approvedCount > 0 ? `${approvalRate}% cobrado` : "Sin cobros",
      pendingDelta: data.kpis.pendingOrdersCount > 0 ? `${pendingRate}% del total` : "Al día",
      servicesDelta: `${activeServicePct}% en curso`,
      lowStockDelta: data.kpis.lowStockCount > 0 ? "Revisar SKU" : "Saludable",
      quotesDelta: `${data.quotes.length} totales`,
    };
  }, [data]);

  const navBadges: Partial<Record<AdminTab, number>> = {
    pedidos: data.kpis.pendingOrdersCount,
    pagos: data.payments.filter((p) => p.status === "PROOF_SUBMITTED").length,
    servicios: data.kpis.activeServicesCount,
    cotizaciones: data.kpis.openQuotesCount,
  };

  function handleSelectTab(nextTab: AdminTab) {
    setTab(nextTab);
    playTransition();
  }

  async function apiAction(url: string, method: string, body?: unknown, successMsg?: string) {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        playError();
        notify(json.error ?? "No se pudo completar la acción.", "error");
        return null;
      }
      playSuccess();
      if (successMsg) notify(successMsg, "success");
      router.refresh();
      return json;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ct-container py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <AdminSidebar
          items={visibleNav}
          activeTab={tab}
          onSelectTab={handleSelectTab}
          userRole={data.currentUser.role}
          userName={data.currentUser.name}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          badges={navBadges}
        />

        <div className="flex-1 min-w-0 w-full space-y-6 overflow-x-clip">
          <AdminHeader
            activeItem={activeNavItem}
            userRole={data.currentUser.role}
            canSeeFinance={data.canSeeFinance}
            onRefresh={() => router.refresh()}
            onOpenMobileMenu={() => setMobileSidebarOpen(true)}
            onOpenPdfReport={() => setPdfReportOpen(true)}
          />

          <AdminViewTransition viewKey={tab} className="space-y-6">
            {/* 1. RESUMEN */}
            {tab === "resumen" && (
              <div className="space-y-6">
                {/* KPI Cards with Sparklines */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                  {data.canSeeFinance && (
                    <AdminKpiCard
                      label="Ventas cobradas"
                      value={formatBs(data.kpis.salesCollectedCents ?? 0)}
                      deltaLabel={kpiDeltas.salesDelta}
                      trend="up"
                      accentColor="#00E5FF"
                      icon={<DollarSign className="w-4 h-4 text-[#00E5FF]" />}
                      sparkline={kpiSparklines.salesSpark}
                    />
                  )}
                  <AdminKpiCard
                    label="Pedidos pendientes"
                    value={data.kpis.pendingOrdersCount}
                    deltaLabel={kpiDeltas.pendingDelta}
                    trend={data.kpis.pendingOrdersCount > 0 ? "down" : "up"}
                    accentColor="#F59E0B"
                    icon={<Clock className="w-4 h-4 text-amber-400" />}
                    sparkline={kpiSparklines.pendingSpark}
                  />
                  <AdminKpiCard
                    label="Servicios activos"
                    value={data.kpis.activeServicesCount}
                    deltaLabel={kpiDeltas.servicesDelta}
                    trend="up"
                    accentColor="#8B5CF6"
                    icon={<Wrench className="w-4 h-4 text-[#8B5CF6]" />}
                    sparkline={kpiSparklines.servicesSpark}
                  />
                  <AdminKpiCard
                    label="Alertas stock bajo"
                    value={data.kpis.lowStockCount}
                    deltaLabel={kpiDeltas.lowStockDelta}
                    trend={data.kpis.lowStockCount > 0 ? "down" : "up"}
                    accentColor={data.kpis.lowStockCount > 0 ? "#F43F5E" : "#10B981"}
                    icon={<AlertTriangle className="w-4 h-4 text-amber-400" />}
                    sparkline={kpiSparklines.stockSpark}
                  />
                  <AdminKpiCard
                    label="Cotizaciones abiertas"
                    value={data.kpis.openQuotesCount}
                    deltaLabel={kpiDeltas.quotesDelta}
                    trend="neutral"
                    accentColor="#38BDF8"
                    icon={<FileText className="w-4 h-4 text-sky-400" />}
                    sparkline={kpiSparklines.quotesSpark}
                  />
                </div>

                {/* Interactive Recharts Analytics */}
                <AdminAnalyticsCharts
                  canSeeFinance={data.canSeeFinance}
                  periodDays={periodDays}
                  onChangePeriod={setPeriodDays}
                  ordersInPeriod={filteredOrdersInPeriod}
                  serviceOrders={data.serviceOrders}
                  categoryChartData={categoryChartData}
                  serviceChartData={serviceChartData}
                  drillCategory={drillCategory}
                  onSelectCategory={setDrillCategory}
                  drillServiceStatus={drillServiceStatus}
                  onSelectServiceStatus={setDrillServiceStatus}
                />

                {/* Drill-down table */}
                {(drillCategory || drillServiceStatus) && (
                  <div
                    className="admin-stagger-item rounded-[20px] border p-5 space-y-2.5 text-xs"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                      boxShadow: "var(--shadow-card)",
                    }}
                  >
                    <h3 className="font-heading font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                      Registros que explican la cifra seleccionada ({drillCategory ?? drillServiceStatus})
                    </h3>
                    {drillCategory &&
                      filteredOrdersInPeriod
                        .filter((o) => o.paymentStatus === "APPROVED" && o.categoriesInOrder.includes(drillCategory))
                        .map((o) => (
                          <div
                            key={o.id}
                            className="flex justify-between gap-2 border-b py-2"
                            style={{ borderColor: "var(--border-subtle)" }}
                          >
                            <Link href={`/pedido/${o.id}`} className="underline font-semibold" style={{ color: "var(--accent-cyan)" }}>
                              {o.orderNumber} — {o.customerLabel}
                            </Link>
                            <span className="tabular-nums font-bold" style={{ color: "var(--text-primary)" }}>
                              {formatBs(o.totalCents)}
                            </span>
                          </div>
                        ))}
                    {drillServiceStatus &&
                      data.serviceOrders
                        .filter((s) => s.status === drillServiceStatus)
                        .map((s) => (
                          <div
                            key={s.id}
                            className="flex justify-between gap-2 border-b py-2"
                            style={{ borderColor: "var(--border-subtle)" }}
                          >
                            <Link href={`/seguimiento/${s.ticketNumber}`} className="underline font-semibold" style={{ color: "var(--accent-purple)" }}>
                              {s.ticketNumber} — {s.deviceBrandModel}
                            </Link>
                            <span style={{ color: "var(--text-secondary)" }}>{s.customerName}</span>
                          </div>
                        ))}
                  </div>
                )}
              </div>
            )}

      {/* 1B. ANALÍTICA Y CLIENTES FRECUENTES */}
      {tab === "analitica" && data.currentUser.role !== "TECH" && (
        <AdminCustomerAnalytics analytics={data.analytics} />
      )}

      {/* 2. PRODUCTOS */}
      {tab === "productos" && data.currentUser.role !== "TECH" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiAction(
                "/api/admin/products",
                "POST",
                {
                  sku: newSku,
                  name: newName,
                  model: newModel,
                  categoryId: newCatId,
                  brandId: newBrandId,
                  description: `${newName} (${newModel})`,
                  costCents: Math.round(Number(newCostBs) * 100),
                  priceCents: Math.round(Number(newPriceBs) * 100),
                  stockOnHand: Math.max(0, Number(newStock) || 0),
                },
                "Producto creado."
              );
              setNewSku("");
              setNewName("");
              setNewModel("");
            }}
            className="admin-stagger-item rounded-[20px] border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <h2 className="font-heading font-bold text-sm flex items-center gap-1.5">
              <Plus className="w-4 h-4" style={{ color: "var(--accent-cyan)" }} /> Nuevo producto
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input required placeholder="SKU único" value={newSku} onChange={(e) => setNewSku(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <input required placeholder="Nombre comercial" value={newName} onChange={(e) => setNewName(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <input required placeholder="Modelo" value={newModel} onChange={(e) => setNewModel(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <select value={newCatId} onChange={(e) => setNewCatId(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={newBrandId} onChange={(e) => setNewBrandId(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                {data.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <input required type="number" placeholder="Costo Bs" value={newCostBs} onChange={(e) => setNewCostBs(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <input required type="number" placeholder="Precio Bs" value={newPriceBs} onChange={(e) => setNewPriceBs(e.target.value)} className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <button type="submit" disabled={busy} className="ct-btn h-9 rounded font-semibold" style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}>
                Guardar SKU
              </button>
            </div>
          </form>

          <div
            className="admin-stagger-item overflow-x-auto rounded-[20px] border p-4 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold text-sm">
                Catálogo Administrable ({filteredAdminProducts.length} de {data.products.length})
              </h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
                <input
                  type="search"
                  value={prodQuery}
                  onChange={(e) => setProdQuery(e.target.value)}
                  placeholder="Filtrar por SKU, nombre o marca..."
                  className="h-9 pl-8 pr-3 rounded-xl border text-xs w-64"
                  style={{
                    backgroundColor: "var(--bg-chassis)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            </div>

            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Producto</th>
                  <th className="p-3">Precio Bs</th>
                  <th className="p-3">Stock (Disp / Res)</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                {filteredAdminProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-mono">{p.sku}</td>
                    <td className="p-3 font-medium">
                      {p.name}
                      <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {p.brandName} · {p.model} · {p.categoryName}
                      </span>
                    </td>
                    <td className="p-3 tabular-nums font-semibold">
                      {formatBs(p.promoPriceCents ?? p.priceCents)}
                      {p.promoPriceCents && (
                        <span className="block text-[10px] line-through" style={{ color: "var(--text-muted)" }}>
                          {formatBs(p.priceCents)}
                        </span>
                      )}
                    </td>
                    <td className="p-3 tabular-nums">
                      {p.stockAvailable} disp. ({p.stockOnHand} fís / {p.stockReserved} res)
                    </td>
                    <td className="p-3">{p.isPublished ? "Publicado" : "Archivado"}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openEditProduct(p)}
                          className="ct-btn px-2.5 py-1 rounded border text-[11px] font-bold inline-flex items-center gap-1"
                          style={{
                            borderColor: "var(--border-strong)",
                            backgroundColor: "var(--accent-cyan-soft)",
                            color: "var(--accent-cyan)",
                          }}
                        >
                          <Edit className="w-3 h-3" />
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            apiAction(
                              "/api/admin/products",
                              "PATCH",
                              { id: p.id, isPublished: !p.isPublished },
                              p.isPublished ? "Producto archivado (preserva historial)." : "Producto publicado."
                            )
                          }
                          className="ct-btn px-2.5 py-1 rounded border text-[11px] font-semibold"
                          style={{ borderColor: "var(--border-subtle)" }}
                        >
                          {p.isPublished ? "Desactivar" : "Publicar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Product Editor Overlay Modal */}
          {editingProdId && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Editar producto"
              className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            >
              <div
                className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
                onClick={() => setEditingProdId(null)}
              />
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await apiAction(
                    "/api/admin/products",
                    "PATCH",
                    {
                      id: editingProdId,
                      name: editName,
                      model: editModel,
                      categoryId: editCategoryId,
                      brandId: editBrandId,
                      priceCents: Math.max(100, Math.round(Number(editPriceBs) * 100)),
                      promoPriceCents: editPromoBs.trim()
                        ? Math.max(100, Math.round(Number(editPromoBs) * 100))
                        : null,
                      promoLabel: editPromoLabel.trim() || null,
                      ...(data.canSeeFinance
                        ? { costCents: Math.max(0, Math.round(Number(editCostBs) * 100)) }
                        : {}),
                      stockOnHand: Math.max(0, Math.round(Number(editStockOnHand) || 0)),
                      minStockAlert: Math.max(0, Math.round(Number(editMinStockAlert) || 0)),
                      warrantyMonths: editWarrantyMonths.trim()
                        ? Math.max(0, Math.round(Number(editWarrantyMonths) || 0))
                        : null,
                      description: editDescription,
                      isPublished: editIsPublished,
                      isFeatured: editIsFeatured,
                    },
                    "Producto actualizado correctamente."
                  );
                  if (ok) setEditingProdId(null);
                }}
                className="relative z-10 w-full max-w-2xl rounded-2xl border p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl text-xs"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
                  <h3 className="font-display text-base font-bold">Editar Producto</h3>
                  <button
                    type="button"
                    aria-label="Cerrar editor de producto"
                    onClick={() => setEditingProdId(null)}
                    className="ct-btn w-8 h-8 rounded-lg border flex items-center justify-center"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Nombre comercial</label>
                    <input
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Modelo</label>
                    <input
                      required
                      value={editModel}
                      onChange={(e) => setEditModel(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Categoría</label>
                    <select
                      value={editCategoryId}
                      onChange={(e) => setEditCategoryId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    >
                      {data.categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Marca</label>
                    <select
                      value={editBrandId}
                      onChange={(e) => setEditBrandId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    >
                      {data.brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Precio normal (Bs)</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={editPriceBs}
                      onChange={(e) => setEditPriceBs(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border tabular-nums"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Precio promoción / Black Friday (Bs)</label>
                    <input
                      type="number"
                      min={1}
                      placeholder="Opcional"
                      value={editPromoBs}
                      onChange={(e) => setEditPromoBs(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border tabular-nums"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Etiqueta promoción</label>
                    <input
                      placeholder="Ej. BLACK FRIDAY -15%"
                      value={editPromoLabel}
                      onChange={(e) => setEditPromoLabel(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  {data.canSeeFinance && (
                    <div>
                      <label className="block font-semibold mb-1">Costo interno (Bs)</label>
                      <input
                        type="number"
                        min={0}
                        value={editCostBs}
                        onChange={(e) => setEditCostBs(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border tabular-nums"
                        style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                      />
                    </div>
                  )}
                  <div>
                    <label className="block font-semibold mb-1">Stock físico</label>
                    <input
                      type="number"
                      min={0}
                      value={editStockOnHand}
                      onChange={(e) => setEditStockOnHand(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border tabular-nums"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Alerta mínimo stock</label>
                    <input
                      type="number"
                      min={0}
                      value={editMinStockAlert}
                      onChange={(e) => setEditMinStockAlert(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border tabular-nums"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Garantía (meses)</label>
                    <input
                      type="number"
                      min={0}
                      value={editWarrantyMonths}
                      onChange={(e) => setEditWarrantyMonths(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border tabular-nums"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Descripción técnica</label>
                    <textarea
                      rows={3}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full p-3 rounded-xl border"
                      style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editIsPublished}
                      onChange={(e) => setEditIsPublished(e.target.checked)}
                      className="w-4 h-4 accent-[#00E5FF]"
                    />
                    <span className="font-semibold">Publicado en catálogo</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editIsFeatured}
                      onChange={(e) => setEditIsFeatured(e.target.checked)}
                      className="w-4 h-4 accent-[#00E5FF]"
                    />
                    <span className="font-semibold">Destacado en vitrina</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <button
                    type="button"
                    onClick={() => setEditingProdId(null)}
                    className="ct-btn h-10 px-4 rounded-xl border font-semibold"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="ct-btn h-10 px-5 rounded-xl font-bold"
                    style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 3. INVENTARIO */}
      {tab === "inventario" && data.currentUser.role !== "TECH" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiAction(
                  "/api/admin/inventory",
                  "POST",
                  {
                    action: "adjust",
                    productId: adjProductId,
                    quantityDelta: Number(adjDelta),
                    reason: adjReason,
                  },
                  "Ajuste de inventario registrado."
                );
                setAdjReason("");
              }}
              className="admin-stagger-item rounded-[20px] border p-5 space-y-3 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <h2 className="font-heading font-bold text-sm">Ajuste manual de existencias</h2>
              <select value={adjProductId} onChange={(e) => setAdjProductId(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                {data.products.map((p) => <option key={p.id} value={p.id}>{p.sku} — {p.name} (Stock: {p.stockOnHand})</option>)}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" required value={adjDelta} onChange={(e) => setAdjDelta(e.target.value)} placeholder="Delta (+/-)" className="h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                <input required value={adjReason} onChange={(e) => setAdjReason(e.target.value)} placeholder="Motivo obligatorio del ajuste" className="col-span-2 h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              </div>
              <button type="submit" disabled={busy} className="ct-btn h-9 px-4 rounded font-semibold" style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}>
                Aplicar ajuste
              </button>
            </form>

            <div
              className="admin-stagger-item rounded-[20px] border p-5 space-y-3 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex justify-between items-center">
                <h2 className="font-heading font-bold text-sm">Reservas activas y vencidas</h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => apiAction("/api/admin/inventory", "POST", { action: "release_expired" }, "Barrido de reservas vencidas ejecutado.")}
                  className="ct-btn h-8 px-3 rounded border font-semibold"
                  style={{ borderColor: "var(--border-strong)", color: "var(--accent-cyan)" }}
                >
                  Liberar vencidas
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {data.reservations.map((r) => (
                  <div key={r.id} className="flex justify-between border-b py-1" style={{ borderColor: "var(--border-subtle)" }}>
                    <span>{r.orderNumber} · {r.sku} ({r.quantity}x)</span>
                    <span>{r.status} · {formatDateLaPaz(r.expiresAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className="admin-stagger-item rounded-[20px] border overflow-x-auto"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Delta</th>
                  <th className="p-3">Stock Resultante</th>
                  <th className="p-3">Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                {data.movements.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3 tabular-nums">{formatDateLaPaz(m.createdAt)}</td>
                    <td className="p-3 font-mono">{m.sku}</td>
                    <td className="p-3">{m.type}</td>
                    <td className="p-3 font-bold tabular-nums">{m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}</td>
                    <td className="p-3 tabular-nums">{m.stockOnHandAfter}</td>
                    <td className="p-3">{m.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. COMPRAS Y PROVEEDORES */}
      {tab === "compras" && data.currentUser.role !== "TECH" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiAction(
                "/api/admin/purchases",
                "POST",
                {
                  action: "create",
                  supplierId: poSupplierId,
                  items: [
                    {
                      productId: poProductId,
                      orderedQty: Math.max(1, Number(poQty) || 1),
                      unitCostCents: Math.max(100, Math.round(Number(poCostBs) * 100)),
                    },
                  ],
                },
                "Orden de compra creada (stock NO sumado hasta recepción física)."
              );
            }}
            className="admin-stagger-item rounded-[20px] border p-5 space-y-3 text-xs"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <h2 className="font-heading font-bold text-sm" style={{ color: "var(--text-primary)" }}>
              Registrar nueva orden de compra a proveedor
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <select value={poSupplierId} onChange={(e) => setPoSupplierId(e.target.value)} className="h-9 px-2.5 rounded-lg border min-w-0" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={poProductId} onChange={(e) => setPoProductId(e.target.value)} className="lg:col-span-2 h-9 px-2.5 rounded-lg border min-w-0" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                {data.products.map((p) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
              </select>
              <input type="number" min={1} value={poQty} onChange={(e) => setPoQty(e.target.value)} placeholder="Cantidad" className="h-9 px-2.5 rounded-lg border min-w-0" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              <button type="submit" disabled={busy} className="ct-btn h-9 rounded-lg font-semibold" style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}>
                Crear OC
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {data.purchaseOrders.map((po) => {
              const poStatusLabel =
                po.status === "RECEIVED"
                  ? "Recibida"
                  : po.status === "ORDERED"
                  ? "Ordenada"
                  : po.status === "PARTIAL"
                  ? "Parcial"
                  : po.status === "CANCELLED"
                  ? "Cancelada"
                  : po.status;
              return (
                <div
                  key={po.id}
                  className="rounded-2xl border p-4 space-y-2.5 text-xs min-w-0"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-sm">
                    <span className="min-w-0 break-words">{po.code} — {po.supplierName}</span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 whitespace-nowrap"
                      style={{
                        backgroundColor: po.status === "RECEIVED" ? "rgba(16,185,129,0.14)" : "var(--accent-cyan-soft)",
                        borderColor: po.status === "RECEIVED" ? "rgba(16,185,129,0.35)" : "var(--border-strong)",
                        color: po.status === "RECEIVED" ? "var(--status-ok)" : "var(--accent-cyan)",
                      }}
                    >
                      {poStatusLabel}
                    </span>
                  </div>
                  {po.items.map((it) => {
                    const pending = it.orderedQty - it.receivedQty;
                    return (
                      <div key={it.id} className="flex flex-wrap justify-between items-center gap-2 border-t pt-2 min-w-0" style={{ borderColor: "var(--border-subtle)" }}>
                        <span className="min-w-0 break-words">{it.skuSnapshot} — {it.productNameSnapshot} (Recibido: {it.receivedQty} / {it.orderedQty})</span>
                        {pending > 0 && po.status !== "CANCELLED" && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              apiAction(
                                "/api/admin/purchases",
                                "POST",
                                {
                                  action: "receive",
                                  purchaseOrderId: po.id,
                                  idempotencyKey: `rcpt-${po.id}-${it.id}-${it.receivedQty}`,
                                  items: [{ purchaseOrderItemId: it.id, qtyReceived: pending }],
                                },
                                `Recepción registrada (+${pending} unidades ingresadas a stock).`
                              )
                            }
                            className="ct-btn h-8 px-3 rounded-lg font-semibold shrink-0"
                            style={{ backgroundColor: "var(--status-ok)", color: "#ffffff" }}
                          >
                            Recibir {pending} unid.
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. PEDIDOS */}
      {tab === "pedidos" && data.currentUser.role !== "TECH" && (
        <div className="space-y-6">
          {/* Top Sales Intelligence KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Card 1: Ventas Concretadas */}
            <div
              className="admin-stagger-item rounded-[20px] border p-5 space-y-2 relative overflow-hidden"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "rgba(16, 185, 129, 0.4)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Ventas Concretadas
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <p className="font-heading text-2xl sm:text-3xl font-black tabular-nums" style={{ color: "var(--text-primary)" }}>
                {paidOrders.length}{" "}
                <span className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
                  / {data.orders.length} pedidos
                </span>
              </p>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {Math.round((paidOrders.length / Math.max(1, data.orders.length)) * 100)}% transacciones pagadas
                </span>
              </div>
            </div>

            {/* Card 2: Total Recaudado en Ventas */}
            <div
              className="admin-stagger-item rounded-[20px] border p-5 space-y-2 relative overflow-hidden"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "rgba(6, 182, 212, 0.4)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Total Recaudado en Ventas
                </span>
                <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-500">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <p className="font-heading text-2xl sm:text-3xl font-black tabular-nums text-cyan-600 dark:text-cyan-400">
                {formatBs(totalSalesCollectedCents)}
              </p>
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                <TrendingUp className="w-3.5 h-3.5 text-cyan-500" />
                <span>
                  Ticket promedio: {formatBs(paidOrders.length > 0 ? Math.round(totalSalesCollectedCents / paidOrders.length) : 0)}
                </span>
              </div>
            </div>

            {/* Card 3: Asesores y Canales Activos */}
            <div
              className="admin-stagger-item rounded-[20px] border p-5 space-y-2 relative overflow-hidden"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "rgba(168, 85, 247, 0.4)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Asesores y Vendedores
                </span>
                <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="font-heading text-2xl sm:text-3xl font-black tabular-nums" style={{ color: "var(--text-primary)" }}>
                {sellerStats.length}{" "}
                <span className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
                  canales / asesores
                </span>
              </p>
              <div className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 font-semibold truncate">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Líder: {sellerStats[0]?.name || "Equipo Ventas"} ({sellerStats[0]?.count ?? 0} ventas)
                </span>
              </div>
            </div>

            {/* Card 4: Botón de Exportar Reporte PDF */}
            <div
              className="admin-stagger-item rounded-[20px] border p-5 flex flex-col justify-between gap-3 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(6, 182, 212, 0.12) 100%)",
                borderColor: "rgba(168, 85, 247, 0.45)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-300">
                  Reporte Oficial PDF
                </span>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  Genera informe ejecutivo con NIT, firmas y detalle para gerencia y contabilidad.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPdfReportOpen(true)}
                className="ct-btn w-full h-11 px-4 rounded-xl text-xs font-black text-white flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)" }}
              >
                <Printer className="w-4 h-4" />
                <span>Exportar Reporte PDF</span>
              </button>
            </div>
          </div>

          {/* Seller / Staff Performance Breakdown */}
          <div
            className="admin-stagger-item rounded-[20px] border p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <h3 className="font-heading text-base font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <Users className="w-4 h-4 text-purple-500" />
                  Rendimiento de Ventas por Vendedor / Responsable
                </h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Atribución directa de ventas, pedidos atendidos y recaudación por asesor comercial
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full border" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                {sellerStats.length} responsables registrados
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sellerStats.map((seller) => {
                const share =
                  totalSalesCollectedCents > 0
                    ? Math.round((seller.totalCents / totalSalesCollectedCents) * 100)
                    : 0;
                const initials = seller.name
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();
                return (
                  <div
                    key={seller.name}
                    className="p-3.5 rounded-xl border flex flex-col justify-between gap-3 text-xs"
                    style={{
                      backgroundColor: "var(--bg-chassis)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs shrink-0"
                          style={{
                            backgroundColor: "var(--accent-purple-soft)",
                            color: "var(--accent-purple)",
                            border: "1px solid rgba(168, 85, 247, 0.3)",
                          }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold truncate" style={{ color: "var(--text-primary)" }}>
                            {seller.name}
                          </p>
                          <span className="text-[10px] font-semibold text-slate-500">
                            Rol: {seller.role}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-500 border border-purple-500/30">
                        {seller.count} ventas
                      </span>
                    </div>

                    <div className="space-y-1 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: "var(--text-muted)" }}>Total recaudado:</span>
                        <strong className="font-mono text-cyan-600 dark:text-cyan-400">
                          {formatBs(seller.totalCents)}
                        </strong>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(5, share)}%`,
                            background: "linear-gradient(90deg, #8B5CF6 0%, #06B6D4 100%)",
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px]" style={{ color: "var(--text-muted)" }}>
                        <span>Participación</span>
                        <span>{share}% de las ventas</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Filter and Search Bar */}
          <div
            className="admin-stagger-item rounded-[20px] border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  placeholder="Buscar por N° pedido, cliente, asesor responsable o producto..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border text-xs"
                  style={{
                    backgroundColor: "var(--bg-chassis)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={orderSellerFilter}
                  onChange={(e) => setOrderSellerFilter(e.target.value)}
                  className="h-11 px-3 rounded-xl border text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--bg-chassis)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  <option value="ALL">Todos los asesores</option>
                  {sellerStats.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} ({s.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status Quick Filter Pills */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { id: "ALL", label: `Todos (${data.orders.length})` },
                { id: "PAID_CONFIRMED", label: "Confirmados / Pagados" },
                { id: "READY_FOR_PICKUP", label: "Listos para entrega" },
                { id: "OUT_FOR_DELIVERY", label: "En camino" },
                { id: "DELIVERED", label: "Entregados" },
                { id: "PAYMENT_UNDER_REVIEW", label: "Revisión de pago" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setOrderStatusFilter(pill.id)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all"
                  style={
                    orderStatusFilter === pill.id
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
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Styled Orders Table */}
          <div
            className="admin-stagger-item rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="p-4 border-b flex items-center justify-between gap-3" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-cyan-500" />
                <h3 className="font-heading text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  Listado de Ventas y Pedidos ({filteredOrders.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPdfReportOpen(true)}
                className="ct-btn h-8 px-3 rounded-lg border text-xs font-bold flex items-center gap-1.5"
                style={{
                  borderColor: "rgba(168, 85, 247, 0.4)",
                  backgroundColor: "rgba(168, 85, 247, 0.1)",
                  color: "#A855F7",
                }}
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir reporte PDF
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-wider font-bold"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-chassis)",
                      color: "var(--text-muted)",
                    }}
                  >
                    <th className="p-3.5">Pedido</th>
                    <th className="p-3.5">Cliente</th>
                    <th className="p-3.5">Vendedor / Responsable</th>
                    <th className="p-3.5">Productos</th>
                    <th className="p-3.5">Entrega</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5">Pago</th>
                    <th className="p-3.5 text-right">Total Bs</th>
                    <th className="p-3.5 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                  {filteredOrders.map((o) => {
                    const initials = o.customerLabel
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase();
                    return (
                      <tr
                        key={o.id}
                        className="transition-colors hover:bg-slate-500/5"
                      >
                        {/* Order Number & Date */}
                        <td className="p-3.5">
                          <Link
                            href={`/pedido/${o.id}`}
                            className="font-mono font-bold text-xs underline block"
                            style={{ color: "var(--accent-cyan)" }}
                          >
                            {o.orderNumber}
                          </Link>
                          <span className="text-[11px] block mt-0.5" style={{ color: "var(--text-muted)" }}>
                            {formatDateLaPaz(new Date(o.createdAt), false)}
                          </span>
                        </td>

                        {/* Customer */}
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-7 h-7 rounded-full font-bold text-[10px] flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: "var(--accent-cyan-soft)",
                                color: "var(--accent-cyan)",
                                border: "1px solid rgba(6, 182, 212, 0.3)",
                              }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold block truncate max-w-[130px]" style={{ color: "var(--text-primary)" }}>
                                {o.customerLabel}
                              </span>
                              {o.customerEmail && o.customerEmail !== "—" && (
                                <span className="text-[10px] block truncate max-w-[130px]" style={{ color: "var(--text-muted)" }}>
                                  {o.customerEmail}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Seller / Staff Handler */}
                        <td className="p-3.5">
                          <div className="space-y-0.5">
                            <span className="font-semibold block truncate max-w-[130px]" style={{ color: "var(--text-primary)" }}>
                              {o.sellerName || "Tienda Web"}
                            </span>
                            <span
                              className="inline-block px-1.5 py-0.2 rounded text-[10px] font-bold"
                              style={{
                                backgroundColor:
                                  o.sellerRole === "ADMIN"
                                    ? "rgba(168, 85, 247, 0.15)"
                                    : o.sellerRole === "SALES"
                                    ? "rgba(6, 182, 212, 0.15)"
                                    : "rgba(148, 163, 184, 0.15)",
                                color:
                                  o.sellerRole === "ADMIN"
                                    ? "#A855F7"
                                    : o.sellerRole === "SALES"
                                    ? "#06B6D4"
                                    : "#64748B",
                              }}
                            >
                              {o.sellerRole || "CANAL WEB"}
                            </span>
                          </div>
                        </td>

                        {/* Products Summary */}
                        <td className="p-3.5 max-w-[180px]">
                          <div className="flex items-center gap-2">
                            {o.firstProductImage && (
                              <img
                                src={o.firstProductImage}
                                alt="Producto"
                                className="w-8 h-8 rounded-lg object-contain border p-0.5 shrink-0 bg-white"
                                style={{ borderColor: "var(--border-subtle)" }}
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                                {o.itemsSummary || `${o.itemCount ?? 1} producto(s)`}
                              </p>
                              <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                                {o.itemCount ?? 1} unidad(es)
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Delivery Method */}
                        <td className="p-3.5 text-xs">
                          <span className="font-semibold block" style={{ color: "var(--text-secondary)" }}>
                            {o.deliveryMethod === "PICKUP_POTOSI"
                              ? "Recojo Tienda"
                              : o.deliveryMethod === "LOCAL_DELIVERY"
                              ? "Delivery Potosí"
                              : "Envío Nacional"}
                          </span>
                          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                            Estado: {o.deliveryStatus}
                          </span>
                        </td>

                        {/* Order Status */}
                        <td className="p-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              o.status === "DELIVERED"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                : o.status === "PAID_CONFIRMED" || o.status === "READY_FOR_PICKUP"
                                ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30"
                                : o.status === "CANCELLED"
                                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                                : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {o.status === "DELIVERED" && <CheckCircle2 className="w-3 h-3" />}
                            {o.status === "OUT_FOR_DELIVERY" && <Truck className="w-3 h-3" />}
                            {o.status}
                          </span>
                        </td>

                        {/* Payment Status */}
                        <td className="p-3.5">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              o.paymentStatus === "APPROVED"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {o.paymentStatus}
                          </span>
                        </td>

                        {/* Total Amount */}
                        <td className="p-3.5 text-right font-mono font-bold tabular-nums text-xs" style={{ color: "var(--text-primary)" }}>
                          {formatBs(o.totalCents)}
                        </td>

                        {/* Action Buttons */}
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {o.status === "PAID_CONFIRMED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  apiAction(
                                    `/api/admin/orders/${o.id}`,
                                    "PATCH",
                                    { status: "READY_FOR_PICKUP", deliveryStatus: "READY" },
                                    "Pedido marcado como listo."
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors hover:bg-cyan-500/10"
                                style={{ borderColor: "var(--accent-cyan)", color: "var(--accent-cyan)" }}
                              >
                                Marcar listo
                              </button>
                            )}
                            {(o.status === "READY_FOR_PICKUP" || o.status === "OUT_FOR_DELIVERY") && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  apiAction(
                                    `/api/admin/orders/${o.id}`,
                                    "PATCH",
                                    { status: "DELIVERED", deliveryStatus: "DELIVERED" },
                                    "Pedido entregado."
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-sm"
                                style={{ backgroundColor: "var(--status-ok)" }}
                              >
                                Entregar
                              </button>
                            )}
                            <Link
                              href={`/pedido/${o.id}`}
                              className="px-2 py-1 rounded-lg border text-xs font-semibold"
                              style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
                            >
                              Ver
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. PAGOS */}
      {tab === "pagos" && data.currentUser.role !== "TECH" && (
        <div className="space-y-3">
          {data.payments.map((p) => (
            <div
              key={p.id}
              className="admin-stagger-item rounded-[20px] border p-5 flex flex-wrap items-center justify-between gap-4 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: p.status === "PROOF_SUBMITTED" ? "var(--status-warn)" : "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="space-y-1">
                <p className="font-heading font-bold text-sm">
                  {p.orderNumber} · {formatBs(p.amountCents)} ({p.status})
                </p>
                <p style={{ color: "var(--text-muted)" }}>
                  Método: {p.method} · Ref: {p.referenceNumber ?? "—"} · {formatDateLaPaz(p.createdAt)}
                </p>
                {p.proofFilePath && (
                  <a href={`/api/private-files/${p.proofFilePath}`} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: "var(--accent-cyan)" }}>
                    Abrir comprobante privado
                  </a>
                )}
              </div>
              {p.status === "PROOF_SUBMITTED" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => apiAction(`/api/admin/payments/${p.id}/review`, "POST", { decision: "APPROVED", reviewNotes: "Conciliado en panel." }, "Pago aprobado y stock comprometido.")}
                    className="ct-btn h-9 px-4 rounded-lg font-semibold"
                    style={{ backgroundColor: "var(--status-ok)", color: "#ffffff" }}
                  >
                    Aprobar pago
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => apiAction(`/api/admin/payments/${p.id}/review`, "POST", { decision: "REJECTED", reviewNotes: "Comprobante rechazado en revisión." }, "Pago rechazado.")}
                    className="ct-btn h-9 px-4 rounded-lg border font-semibold"
                    style={{ borderColor: "var(--status-danger)", color: "var(--status-danger)" }}
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 7. COTIZACIONES */}
      {tab === "cotizaciones" && data.currentUser.role !== "TECH" && (
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--border-subtle)" }}>
          <table className="w-full text-xs text-left" style={{ backgroundColor: "var(--bg-surface)" }}>
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                <th className="p-3">Cotización</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Cliente / Empresa</th>
                <th className="p-3">Versión</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Total Bs</th>
                <th className="p-3">Vigencia</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {data.quotes.map((q) => (
                <tr key={q.id}>
                  <td className="p-3 font-bold">{q.quoteNumber}</td>
                  <td className="p-3">{q.type}</td>
                  <td className="p-3">{q.companyName ?? q.customerName}</td>
                  <td className="p-3">v{q.currentVersion}</td>
                  <td className="p-3 font-semibold">{q.status}</td>
                  <td className="p-3 tabular-nums font-bold">{formatBs(q.totalCents)}</td>
                  <td className="p-3 tabular-nums">{formatDateLaPaz(q.validUntil, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 8. SERVICIO TÉCNICO */}
      {tab === "servicios" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="admin-stagger-item lg:col-span-5 space-y-2.5">
            <h2 className="font-heading font-bold text-sm">Órdenes técnicas ({data.serviceOrders.length})</h2>
            {data.serviceOrders.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveServiceId(s.id);
                  const nextOpts = ALLOWED_SERVICE_TRANSITIONS[s.status];
                  if (nextOpts?.[0]) setSrvNextStatus(nextOpts[0]);
                }}
                className="w-full text-left rounded-xl border p-3.5 space-y-1 text-xs"
                style={{
                  backgroundColor: activeService?.id === s.id ? "var(--accent-cyan-soft)" : "var(--bg-surface)",
                  borderColor: activeService?.id === s.id ? "var(--accent-cyan)" : "var(--border-subtle)",
                }}
              >
                <div className="flex justify-between font-bold">
                  <span>{s.ticketNumber}</span>
                  <span style={{ color: "var(--accent-cyan)" }}>{SERVICE_STATUS_LABELS[s.status]}</span>
                </div>
                <p>{s.serviceName} — {s.deviceBrandModel}</p>
                <p style={{ color: "var(--text-muted)" }}>Cliente: {s.customerName}</p>
              </button>
            ))}
          </div>

          {activeService && (
            <div
              className="admin-stagger-item lg:col-span-7 rounded-[20px] border p-5 space-y-5 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-bold">{activeService.ticketNumber}</h2>
                  <p style={{ color: "var(--text-secondary)" }}>
                    {activeService.deviceBrandModel} · Estado actual:{" "}
                    <strong style={{ color: "var(--accent-cyan)" }}>
                      {SERVICE_STATUS_LABELS[activeService.status]}
                    </strong>
                  </p>
                </div>
                <Link href={`/seguimiento/${activeService.ticketNumber}`} className="underline font-semibold" style={{ color: "var(--accent-cyan)" }}>
                  Ver vista cliente
                </Link>
              </div>

              {activeService.internalNotes && (
                <div className="rounded-lg border p-3" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--accent-purple)" }}>
                  <p className="font-semibold" style={{ color: "var(--accent-purple)" }}>Notas internas (solo taller/personal):</p>
                  <p className="whitespace-pre-line">{activeService.internalNotes}</p>
                </div>
              )}

              {/* Add spare part from inventory */}
              <div className="rounded-xl border p-3.5 space-y-2" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)" }}>
                <p className="font-semibold">Asignar repuesto desde inventario (genera salida vinculada)</p>
                <div className="flex gap-2">
                  <select value={srvPartId} onChange={(e) => setSrvPartId(e.target.value)} className="flex-1 h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                    {data.products.map((p) => <option key={p.id} value={p.id}>{p.sku} — {p.name} ({p.stockAvailable} disp.)</option>)}
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      apiAction(
                        `/api/admin/services/${activeService.id}`,
                        "POST",
                        {
                          action: "add_part",
                          productId: srvPartId,
                          quantity: 1,
                          idempotencyKey: `${activeService.id}-${srvPartId}-${Date.now()}`,
                        },
                        "Repuesto asignado e inventario descontado."
                      )
                    }
                    className="ct-btn h-9 px-3 rounded font-semibold"
                    style={{ backgroundColor: "var(--accent-purple)", color: "#ffffff" }}
                  >
                    + Asignar repuesto
                  </button>
                </div>
                <p style={{ color: "var(--text-muted)" }}>
                  Mano de obra: {formatBs(activeService.laborCents)} · Repuestos: {formatBs(activeService.partsTotalCents)} · Aprobado por cliente: {formatBs(activeService.totalApprovedCents)}
                </p>
              </div>

              {/* Issue / Update Quote Version */}
              <div className="rounded-xl border p-3.5 space-y-2" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)" }}>
                <p className="font-semibold">Emitir / actualizar cotización (requiere nueva aceptación del cliente)</p>
                <div className="flex flex-wrap gap-2">
                  <input type="number" min={0} value={srvLaborBs} onChange={(e) => setSrvLaborBs(e.target.value)} placeholder="Mano de obra Bs" className="w-36 h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      apiAction(
                        `/api/admin/services/${activeService.id}`,
                        "POST",
                        {
                          action: "issue_quote",
                          laborCents: Math.max(0, Math.round(Number(srvLaborBs) * 100)),
                          changeReason: "Cotización actualizada desde taller",
                        },
                        "Nueva versión de cotización emitida al cliente."
                      )
                    }
                    className="ct-btn h-9 px-4 rounded font-semibold"
                    style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
                  >
                    Enviar cotización al cliente
                  </button>
                </div>
              </div>

              {/* Stage transition */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiAction(
                    `/api/admin/services/${activeService.id}`,
                    "POST",
                    {
                      action: "transition",
                      toStatus: srvNextStatus,
                      publicMessage: srvPublicMsg || `Estado actualizado a ${SERVICE_STATUS_LABELS[srvNextStatus]}.`,
                      internalNote: srvInternalNote || undefined,
                      diagnosisReport: srvDiagnosis || undefined,
                      closingSummary: srvClosureSummary || undefined,
                      performedTests:
                        srvNextStatus === "DELIVERED"
                          ? srvTestsText.split(";").map((s) => s.trim()).filter(Boolean)
                          : undefined,
                    },
                    "Estado técnico actualizado."
                  );
                  setSrvPublicMsg("");
                  setSrvInternalNote("");
                }}
                className="space-y-3 border-t pt-3"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <p className="font-semibold">Avanzar flujo técnico</p>
                <select value={srvNextStatus} onChange={(e) => setSrvNextStatus(e.target.value as ServiceOrderStatus)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                  {(ALLOWED_SERVICE_TRANSITIONS[activeService.status] ?? []).map((st) => (
                    <option key={st} value={st}>{SERVICE_STATUS_LABELS[st]}</option>
                  ))}
                </select>
                <input required placeholder="Mensaje comprensible para el cliente" value={srvPublicMsg} onChange={(e) => setSrvPublicMsg(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                <input placeholder="Nota interna privada (nunca visible al cliente)" value={srvInternalNote} onChange={(e) => setSrvInternalNote(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                <input placeholder="Diagnóstico técnico (opcional)" value={srvDiagnosis} onChange={(e) => setSrvDiagnosis(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                {srvNextStatus === "DELIVERED" && (
                  <>
                    <input required placeholder="Resumen final de cierre del trabajo" value={srvClosureSummary} onChange={(e) => setSrvClosureSummary(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                    <input required placeholder="Pruebas realizadas (separadas por ;)" value={srvTestsText} onChange={(e) => setSrvTestsText(e.target.value)} className="w-full h-9 px-2.5 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                  </>
                )}
                <button type="submit" disabled={busy} className="ct-btn h-10 px-5 rounded-lg font-semibold" style={{ backgroundColor: "var(--status-ok)", color: "#ffffff" }}>
                  Aplicar transición
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 9. CLIENTES Y GARANTÍAS */}
      {tab === "clientes" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div
            className="admin-stagger-item rounded-[20px] border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <h2 className="font-heading font-bold text-sm">Clientes registrados</h2>
            {data.customers.map((c) => (
              <div key={c.id} className="flex justify-between border-b py-2" style={{ borderColor: "var(--border-subtle)" }}>
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p style={{ color: "var(--text-muted)" }}>{c.email}</p>
                </div>
                <span className="tabular-nums">{c.ordersCount} pedidos · {c.servicesCount} servicios</span>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div
              className="admin-stagger-item rounded-[20px] border p-5 space-y-2"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <h2 className="font-heading font-bold text-sm">Consultas postventa</h2>
              {data.consultations.map((con) => (
                <div key={con.id} className="border-b py-2 space-y-1.5" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="flex justify-between font-semibold">
                    <span>{con.subject} ({con.customerName})</span>
                    <span>{con.status}</span>
                  </div>
                  <p style={{ color: "var(--text-muted)" }}>{con.lastMessage}</p>
                  <button type="button" onClick={() => setReplyTargetId(con.id)} className="underline" style={{ color: "var(--accent-cyan)" }}>
                    Responder
                  </button>
                  {replyTargetId === con.id && (
                    <div className="flex gap-2">
                      <input value={replyBody} onChange={(e) => setReplyBody(e.target.value)} placeholder="Respuesta..." className="flex-1 h-8 px-2 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                      <button
                        type="button"
                        onClick={async () => {
                          await apiAction(`/api/admin/consultations/${con.id}/reply`, "POST", { body: replyBody }, "Respuesta enviada.");
                          setReplyTargetId(null);
                          setReplyBody("");
                        }}
                        className="px-3 rounded font-semibold"
                        style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
                      >
                        Enviar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 10. CONFIGURACIÓN */}
      {tab === "configuracion" && data.isAdmin && (
        <div className="space-y-4 max-w-2xl text-xs">
          <div
            className="admin-stagger-item rounded-[20px] border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <h2 className="font-heading font-bold text-base">Canales y datos comerciales</h2>
            <label className="block font-medium">Número de WhatsApp Business (dejar vacío si no hay número oficial):</label>
            <input value={whatsappInput} onChange={(e) => setWhatsappInput(e.target.value)} placeholder="+591 ..." className="w-full h-10 px-3 rounded border" style={{ backgroundColor: "var(--bg-chassis)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
            <label className="flex items-center gap-2 pt-2">
              <input type="checkbox" checked={transferEnabled} onChange={(e) => setTransferEnabled(e.target.checked)} className="w-4 h-4 accent-[#00E5FF]" />
              <span>Habilitar pago por transferencia / QR con revisión manual</span>
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  apiAction(
                    "/api/admin/config",
                    "PATCH",
                    {
                      key: "pending_business_contacts",
                      valueJson: {
                        ...(data.configs.find((c) => c.key === "pending_business_contacts")?.valueJson ?? {}),
                        whatsappNumber: whatsappInput.trim(),
                      },
                      isPendingRealData: whatsappInput.trim().length === 0,
                    },
                    "Configuración de contacto actualizada."
                  )
                }
                className="ct-btn h-9 px-4 rounded font-semibold"
                style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
              >
                Guardar contacto
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  apiAction(
                    "/api/admin/config",
                    "PATCH",
                    {
                      key: "payment_settings",
                      valueJson: {
                        ...(data.configs.find((c) => c.key === "payment_settings")?.valueJson ?? {}),
                        transferQrEnabled: transferEnabled,
                      },
                    },
                    "Configuración de pagos actualizada."
                  )
                }
                className="ct-btn h-9 px-4 rounded border font-semibold"
                style={{ borderColor: "var(--border-strong)", color: "var(--accent-cyan)" }}
              >
                Guardar estado de QR/Transferencia
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. REPORTES */}
      {tab === "reportes" && (
        <div
          className="admin-stagger-item rounded-[20px] border p-5 space-y-4 text-xs"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h2 className="font-heading font-bold text-base">Exportación de reportes calculados desde base de datos</h2>
          <p style={{ color: "var(--text-secondary)" }}>
            {data.canSeeFinance
              ? "Incluye ventas por producto, categoría, unidades e importes de costo/margen."
              : "Como rol Técnico, el reporte exporta cantidades e importes de venta sin revelar costos internos de compra ni márgenes."}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="/api/admin/reports?format=csv"
              className="ct-btn h-10 px-4 rounded-lg font-semibold inline-flex items-center gap-2"
              style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
            >
              <Download className="w-4 h-4" />
              Descargar reporte CSV
            </a>
            <button
              type="button"
              onClick={() => setPdfReportOpen(true)}
              className="ct-btn h-10 px-5 rounded-lg font-bold text-white inline-flex items-center gap-2 shadow-md transition-transform hover:scale-[1.02]"
              style={{ background: "linear-gradient(135deg, #8B5CF6 0%, #4F46E5 100%)" }}
            >
              <FileText className="w-4 h-4" />
              Exportar Reporte PDF Estilizado
            </button>
            <button
              type="button"
              onClick={() => setPdfReportOpen(true)}
              className="ct-btn h-10 px-4 rounded-lg border font-semibold inline-flex items-center gap-1.5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Printer className="w-4 h-4" />
              Imprimir vista ejecutiva
            </button>
          </div>
        </div>
      )}

      {/* 12. AUDITORÍA */}
      {tab === "auditoria" && data.currentUser.role !== "TECH" && (
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--border-subtle)" }}>
          <table className="w-full text-xs text-left" style={{ backgroundColor: "var(--bg-surface)" }}>
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                <th className="p-3">Fecha (La Paz)</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Acción</th>
                <th className="p-3">Entidad</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {data.auditLogs.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 tabular-nums">{formatDateLaPaz(a.createdAt)}</td>
                  <td className="p-3">{a.actorName}</td>
                  <td className="p-3">{a.actorRole}</td>
                  <td className="p-3 font-semibold">{a.action}</td>
                  <td className="p-3 font-mono">{a.entityType}:{a.entityId.slice(0, 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
          </AdminViewTransition>
        </div>
      </div>

      <AdminPdfReport
        isOpen={pdfReportOpen}
        onClose={() => setPdfReportOpen(false)}
        orders={data.orders}
        canSeeFinance={data.canSeeFinance}
        currentUserName={data.currentUser.name}
      />
    </div>
  );
}
