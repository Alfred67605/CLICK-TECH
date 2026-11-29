"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Cpu,
  Flame,
  HardDrive,
  Headphones,
  Laptop,
  Layers,
  Menu,
  Monitor,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/catalog/ProductCard";
import { CatalogCarousel } from "@/components/catalog/CatalogCarousel";
import { useUISound } from "@/hooks/useUISound";

export interface CatalogItem extends ProductCardData {
  brandSlug: string;
  socket: string | null;
  ramGeneration: string | null;
}

export function CatalogExplorer({
  initialProducts,
  categories,
  brands,
  initialQuery,
  initialCategory,
}: {
  initialProducts: CatalogItem[];
  categories: Array<{ slug: string; name: string }>;
  brands: Array<{ slug: string; name: string }>;
  initialQuery: string;
  initialCategory: string;
}) {
  const router = useRouter();
  const { playClick, playTransition } = useUISound();

  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState("");
  const [socket, setSocket] = useState("");
  const [ramGen, setRamGen] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [blackFridayOnly, setBlackFridayOnly] = useState(false);
  const [maxBs, setMaxBs] = useState("");
  const [sort, setSort] = useState("featured");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const categoryIcons: Record<string, React.ReactNode> = {
    "pcs-armadas": <Sparkles className="w-4 h-4" />,
    "procesadores": <Cpu className="w-4 h-4" />,
    "tarjetas-graficas": <Zap className="w-4 h-4" />,
    "memorias-ram": <Cpu className="w-4 h-4" />,
    "almacenamiento": <HardDrive className="w-4 h-4" />,
    "placas-madre": <Layers className="w-4 h-4" />,
    "laptops": <Laptop className="w-4 h-4" />,
    "monitores": <Monitor className="w-4 h-4" />,
    "perifericos": <Headphones className="w-4 h-4" />,
    "fuentes": <Zap className="w-4 h-4" />,
    "gabinetes": <Layers className="w-4 h-4" />,
    "refrigeracion": <Wrench className="w-4 h-4" />,
    "accesorios": <Sparkles className="w-4 h-4" />,
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const maxCents = maxBs.trim() ? Math.round(Number(maxBs) * 100) : null;

    const list = initialProducts.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (brand && p.brandSlug !== brand) return false;
      if (socket && p.socket !== socket) return false;
      if (ramGen && p.ramGeneration !== ramGen) return false;
      if (inStockOnly && p.stockAvailable <= 0) return false;
      if (blackFridayOnly && !(p.promoPriceCents !== null && p.promoPriceCents < p.priceCents)) return false;
      const effectivePrice = p.promoPriceCents ?? p.priceCents;
      if (maxCents !== null && Number.isFinite(maxCents) && effectivePrice > maxCents) return false;
      if (query) {
        const hay = `${p.name} ${p.model} ${p.sku} ${p.brandName} ${p.categoryName}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sort === "price-asc") {
      return [...list].sort(
        (a, b) => (a.promoPriceCents ?? a.priceCents) - (b.promoPriceCents ?? b.priceCents)
      );
    }
    if (sort === "price-desc") {
      return [...list].sort(
        (a, b) => (b.promoPriceCents ?? b.priceCents) - (a.promoPriceCents ?? a.priceCents)
      );
    }
    return list;
  }, [initialProducts, q, category, brand, socket, ramGen, inStockOnly, blackFridayOnly, maxBs, sort]);

  const blackFridayCount = useMemo(
    () =>
      initialProducts.filter((p) => p.promoPriceCents !== null && p.promoPriceCents < p.priceCents)
        .length,
    [initialProducts]
  );

  function resetAll() {
    playClick();
    setQ("");
    setCategory("");
    setBrand("");
    setSocket("");
    setRamGen("");
    setInStockOnly(false);
    setBlackFridayOnly(false);
    setMaxBs("");
    setSort("featured");
    router.replace("/catalogo");
  }

  function toggleDrawer(next: boolean) {
    playTransition();
    setDrawerOpen(next);
  }

  const activeFiltersCount =
    (category ? 1 : 0) +
    (brand ? 1 : 0) +
    (socket ? 1 : 0) +
    (ramGen ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (blackFridayOnly ? 1 : 0) +
    (maxBs ? 1 : 0);

  const selectedCategoryName =
    categories.find((c) => c.slug === category)?.name ?? "";
  const selectedBrandName =
    brands.find((b) => b.slug === brand)?.name ?? "";

  return (
    <div className="ct-container py-5 space-y-5">
      {/* Top Header Row - Full Width */}
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1
              className="font-display text-2xl sm:text-3xl font-black tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Catálogo ClickTech
            </h1>
            <span
              className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: "var(--accent-cyan-soft)",
                borderColor: "var(--border-strong)",
                color: "var(--accent-cyan)",
              }}
            >
              {filtered.length} productos
            </span>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
            Equipos y componentes con disponibilidad real en Potosí y despacho verificado en Bolivianos (Bs).
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search
              className="w-4 h-4 absolute left-3.5 top-3"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="cat-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar GPU, Ryzen, laptop o SKU..."
              className="w-full h-10 pl-10 pr-10 rounded-xl border text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            {q && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQ("")}
                className="ct-btn absolute right-3 top-3"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hero 5-second Spotlight Carousel */}
      {!category && !q && !blackFridayOnly && (
        <CatalogCarousel products={initialProducts} />
      )}

      {/* Full-Width Catalog Stage (no left sidebar hogging screen space) */}
      <main className="w-full min-w-0 space-y-4">
        {/* Full-Width Balanced Toolbar with Prominent Hamburger Trigger */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border w-full"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Prominent Hamburger Options Trigger (all breakpoints) */}
            <button
              type="button"
              data-sound="none"
              onClick={() => toggleDrawer(true)}
              aria-expanded={drawerOpen}
              aria-controls="catalog-filter-drawer"
              className="ct-btn h-12 px-5 rounded-xl inline-flex items-center gap-2.5 text-sm font-extrabold text-white shadow-md transition-transform hover:scale-[1.01] shrink-0"
              style={{
                background: "linear-gradient(90deg, #0284C7 0%, #00B4D8 100%)",
              }}
            >
              <Menu className="w-5 h-5 shrink-0" />
              <span>Categorías y Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-extrabold bg-white text-[#031942]">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Direct Quick Category Select (keeps E2E getByLabel("Categoría") instantaneous) */}
            <div className="flex items-center gap-2 text-sm">
              <label
                htmlFor="cat-select"
                className="font-semibold text-xs hidden sm:inline"
                style={{ color: "var(--text-muted)" }}
              >
                Categoría
              </label>
              <select
                id="cat-select"
                aria-label="Categoría"
                value={category}
                onChange={(e) => {
                  playClick();
                  setCategory(e.target.value);
                }}
                className="h-11 px-3.5 rounded-xl border text-sm font-semibold"
                style={{
                  backgroundColor: "var(--bg-chassis)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="">Todas las categorías</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Brand Select */}
            <select
              aria-label="Filtrar por marca"
              value={brand}
              onChange={(e) => {
                playClick();
                setBrand(e.target.value);
              }}
              className="h-11 px-3.5 rounded-xl border text-sm font-medium hidden md:block"
              style={{
                backgroundColor: "var(--bg-chassis)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <option value="">Todas las marcas</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-xs font-semibold hidden sm:inline" style={{ color: "var(--text-muted)" }}>
                Orden:
              </span>
              <select
                aria-label="Ordenar productos"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-11 px-3.5 rounded-xl border text-sm font-medium"
                style={{
                  backgroundColor: "var(--bg-chassis)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="featured">Destacados primero</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
              </select>
            </div>

            {blackFridayCount > 0 && (
              <button
                type="button"
                data-sound={blackFridayOnly ? "toggleOff" : "toggleOn"}
                onClick={() => setBlackFridayOnly((v) => !v)}
                className="ct-btn h-11 px-4 rounded-xl border text-sm font-extrabold inline-flex items-center gap-1.5"
                style={
                  blackFridayOnly
                    ? {
                        backgroundColor: "#E11D48",
                        borderColor: "#FB7185",
                        color: "#FFFFFF",
                      }
                    : {
                        backgroundColor: "rgba(225, 29, 72, 0.12)",
                        borderColor: "rgba(244, 63, 94, 0.45)",
                        color: "#F43F5E",
                      }
                }
              >
                <Flame className="w-4 h-4" />
                Black Friday ({blackFridayCount})
              </button>
            )}

            <span
              className="hidden sm:inline-flex h-11 px-3.5 rounded-xl border items-center text-xs font-mono font-bold"
              style={{
                backgroundColor: "var(--bg-chassis)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              {filtered.length} de {initialProducts.length}
            </span>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                data-sound="close"
                onClick={resetAll}
                className="ct-btn h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5"
                style={{
                  backgroundColor: "var(--accent-cyan-soft)",
                  borderColor: "var(--border-strong)",
                  color: "var(--accent-cyan)",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restablecer
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <button
                type="button"
                onClick={() => setCategory("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--accent-cyan-soft)",
                  borderColor: "var(--border-strong)",
                  color: "var(--accent-cyan)",
                }}
              >
                <span>Categoría: {selectedCategoryName}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {brand && (
              <button
                type="button"
                onClick={() => setBrand("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span>Marca: {selectedBrandName}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {socket && (
              <button
                type="button"
                onClick={() => setSocket("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold font-mono"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span>Socket: {socket}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {ramGen && (
              <button
                type="button"
                onClick={() => setRamGen("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold font-mono"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span>RAM: {ramGen}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {maxBs && (
              <button
                type="button"
                onClick={() => setMaxBs("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span>Máx: Bs {maxBs}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <span>Solo disponibles</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Expanded Full-Width Product Grid (up to 5 columns on wide screens) */}
        {filtered.length === 0 ? (
          <div
            className="rounded-2xl border p-12 text-center space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
          >
            <div
              className="w-16 h-16 mx-auto rounded-full border flex items-center justify-center"
              style={{
                backgroundColor: "var(--accent-cyan-soft)",
                borderColor: "var(--border-strong)",
                color: "var(--accent-cyan)",
              }}
            >
              <SlidersHorizontal className="w-8 h-8" />
            </div>
            <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              No hay productos con esos filtros exactos.
            </p>
            <p className="text-sm max-w-md mx-auto" style={{ color: "var(--text-secondary)" }}>
              Limpia los filtros o consulta la compatibilidad de tu equipo por WhatsApp al 67605477.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="ct-btn ct-btn-primary h-11 px-6 rounded-xl text-sm font-bold"
              style={{ backgroundColor: "var(--accent-cyan)", color: "var(--accent-cyan-ink)" }}
            >
              Ver todos los productos ({initialProducts.length})
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 w-full min-w-0">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>

      {/* Slide-Over Hamburger Drawer with Full Categories & Compatibility Filters */}
      {drawerOpen && (
        <div
          id="catalog-filter-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de categorías y filtros técnicos"
          className="fixed inset-0 z-[70] flex"
        >
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => toggleDrawer(false)}
          />

          <aside
            className="relative z-10 w-[90vw] max-w-sm h-full border-r flex flex-col shadow-2xl overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {/* Drawer Header */}
            <div
              className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4" style={{ color: "var(--accent-cyan)" }} />
                <span className="font-display text-sm font-extrabold uppercase tracking-wider">
                  Categorías y Filtros
                </span>
              </div>
              <button
                type="button"
                aria-label="Cerrar menú de categorías"
                onClick={() => toggleDrawer(false)}
                className="ct-btn w-8 h-8 rounded-lg border flex items-center justify-center"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Filter Sections */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Vertical Category Navigation */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span
                    className="font-bold text-xs uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Categorías
                  </span>
                  {category && (
                    <button
                      type="button"
                      onClick={() => setCategory("")}
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--accent-cyan)" }}
                    >
                      Ver todas
                    </button>
                  )}
                </div>

                <nav aria-label="Filtro lateral de productos" className="space-y-1">
                  <button
                    type="button"
                    data-sound="toggleOn"
                    onClick={() => setCategory("")}
                    className="ct-btn w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between border"
                    style={
                      category === ""
                        ? {
                            backgroundColor: "var(--accent-cyan-soft)",
                            borderColor: "var(--border-strong)",
                            color: "var(--accent-cyan)",
                          }
                        : {
                            backgroundColor: "transparent",
                            borderColor: "transparent",
                            color: "var(--text-secondary)",
                          }
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4" style={{ color: "var(--accent-cyan)" }} />
                      <span>Todos los productos</span>
                    </span>
                    <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {initialProducts.length}
                    </span>
                  </button>

                  {categories.map((c) => {
                    const isSelected = category === c.slug;
                    const count = initialProducts.filter((p) => p.categorySlug === c.slug).length;
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        data-sound={isSelected ? "toggleOff" : "toggleOn"}
                        onClick={() => setCategory(isSelected ? "" : c.slug)}
                        className="ct-btn w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between border"
                        style={
                          isSelected
                            ? {
                                backgroundColor: "var(--accent-cyan-soft)",
                                borderColor: "var(--border-strong)",
                                color: "var(--accent-cyan)",
                              }
                            : {
                                backgroundColor: "transparent",
                                borderColor: "transparent",
                                color: "var(--text-secondary)",
                              }
                        }
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span
                            style={{
                              color: isSelected ? "var(--accent-cyan)" : "var(--text-muted)",
                            }}
                          >
                            {categoryIcons[c.slug] || <Layers className="w-4 h-4" />}
                          </span>
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="font-mono text-[11px] ml-2" style={{ color: "var(--text-muted)" }}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Technical Compatibility Filters */}
              <div
                className="pt-4 border-t space-y-4"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <span
                  className="font-bold text-xs uppercase tracking-wider block"
                  style={{ color: "var(--text-muted)" }}
                >
                  Compatibilidad Técnica
                </span>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="socket-filter"
                      className="block text-[11px] mb-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Socket de Procesador
                    </label>
                    <select
                      id="socket-filter"
                      value={socket}
                      onChange={(e) => setSocket(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border text-xs font-mono"
                      style={{
                        backgroundColor: "var(--bg-chassis)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <option value="">Cualquier Socket</option>
                      <option value="AM4">Socket AM4 (Ryzen 5000)</option>
                      <option value="AM5">Socket AM5 (Ryzen 7000/8000)</option>
                      <option value="LGA1700">Intel LGA1700 (12ª-14ª)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ram-filter"
                      className="block text-[11px] mb-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Generación de RAM
                    </label>
                    <select
                      id="ram-filter"
                      value={ramGen}
                      onChange={(e) => setRamGen(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border text-xs font-mono"
                      style={{
                        backgroundColor: "var(--bg-chassis)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <option value="">Cualquier Generación</option>
                      <option value="DDR4">DDR4 (3200 / 3600 MHz)</option>
                      <option value="DDR5">DDR5 (5600+ MHz)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="brand-filter"
                      className="block text-[11px] mb-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Marca
                    </label>
                    <select
                      id="brand-filter"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border text-xs"
                      style={{
                        backgroundColor: "var(--bg-chassis)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <option value="">Todas las marcas</option>
                      {brands.map((b) => (
                        <option key={b.slug} value={b.slug}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="max-price"
                      className="block text-[11px] mb-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Precio máximo (Bs)
                    </label>
                    <input
                      id="max-price"
                      type="number"
                      min={0}
                      value={maxBs}
                      onChange={(e) => setMaxBs(e.target.value)}
                      placeholder="Sin límite"
                      className="w-full h-9 px-3 rounded-lg border text-xs tabular-nums"
                      style={{
                        backgroundColor: "var(--bg-chassis)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#00E5FF] rounded"
                    />
                    <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                      Solo disponibles
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Apply/Reset Footer */}
            <div
              className="p-4 border-t flex items-center gap-2.5 shrink-0"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  data-sound="close"
                  onClick={resetAll}
                  className="ct-btn h-10 px-3.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Limpiar
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleDrawer(false)}
                className="ct-btn flex-1 h-10 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: "var(--accent-cyan)",
                  color: "var(--accent-cyan-ink)",
                }}
              >
                <Check className="w-4 h-4" />
                Ver {filtered.length} productos
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
