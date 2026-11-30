"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { formatBsCompact } from "@/lib/domain/money";
import type { ProductCardData } from "@/components/catalog/ProductCard";
import { EmberParticlesCanvas } from "@/components/ui/EmberParticlesCanvas";

gsap.registerPlugin(useGSAP);

type CarouselFilter = "all" | "black-friday";

export function CatalogCarousel({ products }: { products: ProductCardData[] }) {
  const { addToCart, theme } = useStore();
  const isLight = theme === "light";
  const { playClick, playHover } = useUISound();

  const stageRef = useRef<HTMLElement | null>(null);
  const directionRef = useRef<1 | -1>(1);

  const [campaignTab, setCampaignTab] = useState<CarouselFilter>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const blackFridaySlides = useMemo(
    () =>
      products.filter(
        (p) =>
          p.promoPriceCents !== null &&
          p.promoPriceCents < p.priceCents &&
          p.stockAvailable > 0
      ),
    [products]
  );

  const allSlides = useMemo(() => {
    const seen = new Set<string>();
    const ordered: ProductCardData[] = [];
    for (const p of blackFridaySlides) {
      seen.add(p.id);
      ordered.push(p);
    }
    for (const p of products) {
      if (!seen.has(p.id) && p.stockAvailable > 0) {
        seen.add(p.id);
        ordered.push(p);
      }
      if (ordered.length >= 16) break;
    }
    return ordered.length > 0 ? ordered : products.slice(0, 12);
  }, [products, blackFridaySlides]);

  const slides =
    campaignTab === "black-friday" && blackFridaySlides.length > 0 ? blackFridaySlides : allSlides;
  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const active = slides[safeIndex];

  // Auto-advance every 5 seconds unless hovered
  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      directionRef.current = 1;
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length, isHovered]);

  // Pro directional GSAP transition choreography on slide change
  useGSAP(
    () => {
      if (!active) return;
      if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const dir = directionRef.current;
      const staggerEls = gsap.utils.toArray<HTMLElement>("[data-carousel-stagger]");
      const mediaEl = stageRef.current?.querySelector<HTMLElement>("[data-carousel-hero-media]");

      const tl = gsap.timeline();
      if (staggerEls.length > 0) {
        tl.fromTo(
          staggerEls,
          { x: dir * -28, opacity: 0, y: 8 },
          {
            x: 0,
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform",
          },
          0
        );
      }
      if (mediaEl) {
        tl.fromTo(
          mediaEl,
          { x: dir * 75, scale: 0.86, opacity: 0 },
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 0.68,
            ease: "expo.out",
            clearProps: "transform,opacity",
          },
          0
        );
      }
    },
    { scope: stageRef, dependencies: [active?.id] }
  );

  // Live 5-second countdown progress bar
  useGSAP(
    () => {
      if (!active) return;
      const barEl = stageRef.current?.querySelector<HTMLElement>("[data-carousel-progress]");
      if (!barEl) return;
      gsap.killTweensOf(barEl);

      if (
        isHovered ||
        slides.length <= 1 ||
        (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      ) {
        gsap.set(barEl, { scaleX: 0 });
        return;
      }

      gsap.fromTo(barEl, { scaleX: 0 }, { scaleX: 1, duration: 5, ease: "none" });
    },
    { scope: stageRef, dependencies: [active?.id, isHovered, slides.length] }
  );

  if (!active) return null;

  const effectivePrice = active.promoPriceCents ?? active.priceCents;
  const hasDiscount = active.promoPriceCents !== null && active.promoPriceCents < active.priceCents;
  const isPromoHero = Boolean(active.promoLabel?.toUpperCase().includes("BLACK FRIDAY")) || hasDiscount;
  const discountPct = hasDiscount
    ? Math.max(1, Math.round(((active.priceCents - effectivePrice) / active.priceCents) * 100))
    : 0;
  const savingsCents = hasDiscount ? active.priceCents - effectivePrice : 0;
  const specsList = Object.entries((active.shortSpecsJson ?? {}) as Record<string, string>).slice(0, 3);

  const primaryRibbonGradient = isPromoHero
    ? "linear-gradient(90deg, #EF4444 0%, #EA580C 100%)"
    : "linear-gradient(90deg, #0284C7 0%, #00B4D8 100%)";
  const accentColor = isLight
    ? isPromoHero
      ? "#EA580C"
      : "#0284C7"
    : isPromoHero
    ? "#F97316"
    : "#38BDF8";
  const ctaGradient = isPromoHero
    ? "linear-gradient(90deg, #F97316 0%, #DC2626 70%)"
    : isLight
    ? "linear-gradient(90deg, #0284C7 0%, #2563EB 100%)"
    : "linear-gradient(90deg, #00E5FF 0%, #0284C7 55%, #1D4ED8 100%)";

  function goPrev() {
    playClick();
    directionRef.current = -1;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    playClick();
    directionRef.current = 1;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  return (
    <section
      ref={stageRef}
      aria-label="Vitrina Hero ClickTech y Ofertas Black Friday"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative rounded-3xl overflow-hidden transition-colors duration-300"
      style={{
        background: isLight
          ? isPromoHero
            ? "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 50%, #FED7AA 100%)"
            : "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 50%, #DBEAFE 100%)"
          : isPromoHero
          ? "linear-gradient(180deg, #050508 0%, #140505 52%, #330C05 86%, #4F1507 100%)"
          : "linear-gradient(135deg, #030A1A 0%, #071D45 48%, #0C3273 84%, #10449B 100%)",
        border: isLight
          ? isPromoHero
            ? "2px solid #FB923C"
            : "2px solid #38BDF8"
          : isPromoHero
          ? "2px solid rgba(249, 115, 22, 0.55)"
          : "2px solid rgba(56, 189, 248, 0.5)",
        boxShadow: isLight
          ? isPromoHero
            ? "0 18px 40px -16px rgba(234, 88, 12, 0.25)"
            : "0 18px 40px -16px rgba(2, 132, 199, 0.22)"
          : isPromoHero
          ? "0 24px 54px -18px rgba(234, 88, 12, 0.45)"
          : "0 24px 52px -18px rgba(2, 132, 199, 0.4)",
      }}
    >
      {/* Top Bar: Campaign Tabs & Live Counter */}
      <div
        className="relative z-30 px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3"
        style={
          isLight
            ? {
                borderColor: "rgba(148, 163, 184, 0.35)",
                backgroundColor: "rgba(255, 255, 255, 0.84)",
                backdropFilter: "blur(8px)",
              }
            : {
                borderColor: "rgba(255, 255, 255, 0.14)",
                backgroundColor: "rgba(5, 8, 18, 0.72)",
                backdropFilter: "blur(8px)",
              }
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-sound="none"
            onClick={() => {
              playClick();
              directionRef.current = 1;
              setCampaignTab("all");
              setActiveIndex(0);
            }}
            className="ct-btn h-8 px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors"
            style={
              campaignTab === "all"
                ? {
                    backgroundColor: isLight ? "#0284C7" : "#00E5FF",
                    borderColor: isLight ? "#0284C7" : "#00E5FF",
                    color: isLight ? "#FFFFFF" : "#020617",
                  }
                : isLight
                ? {
                    backgroundColor: "#F1F5F9",
                    borderColor: "#CBD5E1",
                    color: "#334155",
                  }
                : {
                    backgroundColor: "rgba(255,255,255,0.08)",
                    borderColor: "rgba(255,255,255,0.22)",
                    color: "#E2E8F0",
                  }
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            Destacados ({allSlides.length})
          </button>

          {blackFridaySlides.length > 0 && (
            <button
              type="button"
              data-sound="none"
              onClick={() => {
                playClick();
                directionRef.current = 1;
                setCampaignTab("black-friday");
                setActiveIndex(0);
              }}
              className="ct-btn h-8 px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors"
              style={
                campaignTab === "black-friday"
                  ? {
                      background: "linear-gradient(90deg, #F97316 0%, #DC2626 100%)",
                      borderColor: "#FB923C",
                      color: "#FFFFFF",
                    }
                  : isLight
                  ? {
                      backgroundColor: "#FFF1F2",
                      borderColor: "#FECDD3",
                      color: "#BE123C",
                    }
                  : {
                      backgroundColor: "rgba(220, 38, 38, 0.22)",
                      borderColor: "rgba(248, 113, 113, 0.45)",
                      color: "#FECACA",
                    }
              }
            >
              <Flame className="w-3.5 h-3.5" />
              BLACK FRIDAY ({blackFridaySlides.length})
            </button>
          )}
        </div>
      </div>

      {/* Main Bold Banner Stage */}
      <div className="relative px-10 sm:px-14 py-6 sm:py-8 overflow-hidden">
        {!isLight && (
          <EmberParticlesCanvas
            variant={isPromoHero ? "fire" : "cyan"}
            density={isPromoHero ? 64 : 52}
            className="absolute inset-0 z-10"
          />
        )}

        {/* Diagonal Graphic Corner Bars */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-4 right-5 z-0 flex items-center gap-2 ${
            isLight ? "opacity-30" : "opacity-90"
          }`}
        >
          <span
            className="block w-8 sm:w-10 h-16 sm:h-20 -skew-x-[22deg]"
            style={{
              background: isPromoHero
                ? "linear-gradient(180deg, #F97316 0%, rgba(220,38,38,0.1) 100%)"
                : "linear-gradient(180deg, #38BDF8 0%, rgba(2,132,199,0.1) 100%)",
            }}
          />
          <span
            className="block w-5 sm:w-6 h-12 sm:h-16 -skew-x-[22deg] translate-y-4"
            style={{
              background: isLight
                ? "linear-gradient(180deg, rgba(148,163,184,0.35) 0%, rgba(148,163,184,0.05) 100%)"
                : "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.05) 100%)",
            }}
          />
        </div>
        {!isLight && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-12 z-0 flex items-end gap-2 opacity-85">
            <span
              className="block w-24 sm:w-32 h-10 sm:h-12 skew-x-[32deg] translate-y-2"
              style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 100%)" }}
            />
            <span
              className="block w-6 sm:w-8 h-10 sm:h-12 skew-x-[32deg] translate-y-2"
              style={{ background: primaryRibbonGradient }}
            />
          </div>
        )}

        {/* Left / Right Navigation Arrows */}
        <button
          type="button"
          data-sound="none"
          onClick={goPrev}
          aria-label="Producto anterior del carrusel"
          className="ct-btn absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-30 h-11 w-9 sm:h-14 sm:w-11 rounded-xl border flex items-center justify-center shadow-lg backdrop-blur-md"
          style={
            isLight
              ? {
                  backgroundColor: "rgba(255, 255, 255, 0.92)",
                  borderColor: "#CBD5E1",
                  color: "#0F172A",
                }
              : {
                  backgroundColor: "rgba(9, 14, 28, 0.8)",
                  borderColor: "rgba(255, 255, 255, 0.22)",
                  color: "#FFFFFF",
                }
          }
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          data-sound="none"
          onClick={goNext}
          aria-label="Siguiente producto del carrusel"
          className="ct-btn absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-30 h-11 w-9 sm:h-14 sm:w-11 rounded-xl border flex items-center justify-center shadow-lg backdrop-blur-md"
          style={
            isLight
              ? {
                  backgroundColor: "rgba(255, 255, 255, 0.92)",
                  borderColor: "#CBD5E1",
                  color: "#0F172A",
                }
              : {
                  backgroundColor: "rgba(9, 14, 28, 0.8)",
                  borderColor: "rgba(255, 255, 255, 0.22)",
                  color: "#FFFFFF",
                }
          }
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Active Slide Content */}
        <div
          key={active.id}
          className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          {/* Left Copy & Price Spotlight */}
          <div className="lg:col-span-6 space-y-3.5">
            <div data-carousel-stagger className="flex items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1.5 px-4 py-1 -skew-x-12 text-xs sm:text-sm font-black uppercase tracking-wider text-white shadow-md"
                style={{ background: primaryRibbonGradient }}
              >
                <span className="skew-x-12 inline-flex items-center gap-1.5">
                  {isPromoHero ? <Flame className="w-3.5 h-3.5 fill-white" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {isPromoHero
                    ? `BLACK FRIDAY · -${discountPct}% OFF`
                    : `HERO OFFER · ${active.categoryName}`}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-6 -skew-x-12 opacity-80"
                style={{ backgroundColor: accentColor }}
              />
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-6 -skew-x-12 opacity-40"
                style={{ backgroundColor: accentColor }}
              />
            </div>

            <Link data-carousel-stagger href={`/producto/${active.slug}`} className="block group space-y-1">
              <div
                className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none"
                style={{
                  color: isLight ? (isPromoHero ? "#C2410C" : "#0369A1") : "#FFFFFF",
                }}
              >
                {active.brandName}
              </div>
              <h2
                className={`font-heading text-lg sm:text-2xl font-extrabold tracking-tight leading-snug group-hover:underline ${
                  isLight ? "text-slate-900" : "text-slate-100"
                }`}
              >
                {active.name}
              </h2>
            </Link>

            <div data-carousel-stagger className="flex items-center gap-2 pt-0.5">
              <span className="block h-1.5 w-14 rounded-full" style={{ backgroundColor: accentColor }} />
              <span className={`block h-0.5 w-20 rounded-full ${isLight ? "bg-slate-300" : "bg-white/30"}`} />
            </div>

            {specsList.length > 0 && (
              <div data-carousel-stagger className="flex flex-wrap gap-1.5">
                {specsList.map(([k, v]) => (
                  <span
                    key={k}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium backdrop-blur-xs ${
                      isLight
                        ? "bg-white/85 border-slate-300 text-slate-800"
                        : "bg-white/10 border-white/20 text-slate-100"
                    }`}
                  >
                    <strong className={`font-bold ${isLight ? "text-slate-950" : "text-white"}`}>{k}:</strong> {v}
                  </span>
                ))}
              </div>
            )}

            <div data-carousel-stagger className="pt-1 space-y-2">
              {hasDiscount && (
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  <span className={`font-medium ${isLight ? "text-slate-600" : "text-slate-300"}`}>Antes</span>
                  <span
                    className={`font-extrabold tabular-nums ${isLight ? "text-slate-700" : "text-slate-200"}`}
                    style={{
                      textDecoration: "line-through",
                      textDecorationColor: "#FB7185",
                      textDecorationThickness: "2px",
                    }}
                  >
                    {formatBsCompact(active.priceCents)}
                  </span>
                  <span
                    className={`text-xs font-bold border px-2.5 py-0.5 rounded-full ${
                      isLight
                        ? "text-emerald-800 bg-emerald-50 border-emerald-300"
                        : "text-emerald-200 bg-emerald-950/75 border-emerald-400/40"
                    }`}
                  >
                    Ahorras {formatBsCompact(savingsCents)}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <div
                  className="inline-flex items-center gap-2.5 px-5 py-2 rounded-2xl bg-white shadow-lg"
                  style={{ border: `2px solid ${accentColor}` }}
                >
                  {hasDiscount && (
                    <span
                      className="px-2.5 py-0.5 -skew-x-12 text-xs font-extrabold uppercase text-white"
                      style={{ backgroundColor: "#DC2626" }}
                    >
                      <span className="inline-block skew-x-12">Ahora</span>
                    </span>
                  )}
                  <span
                    className="font-display text-2xl sm:text-4xl font-black tabular-nums tracking-tight"
                    style={{ color: isPromoHero ? "#C8102E" : isLight ? "#0F172A" : "#031942" }}
                  >
                    {formatBsCompact(effectivePrice)}
                  </span>
                </div>
              </div>
            </div>

            <div data-carousel-stagger className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-sound="none"
                onPointerEnter={() => playHover()}
                disabled={active.stockAvailable <= 0}
                onClick={() => addToCart(active.id, 1)}
                aria-label={`Agregar ${active.name} al carrito`}
                className="ct-btn h-12 px-6 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider text-white inline-flex items-center gap-2.5 shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-45"
                style={{ background: ctaGradient }}
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="border-l border-white/35 pl-2.5">COMPRAR AHORA</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <Link
                href={`/producto/${active.slug}`}
                className={`ct-btn h-11 px-4 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center justify-center backdrop-blur-xs ${
                  isLight
                    ? "border-slate-300 bg-white/90 text-slate-900 hover:bg-white"
                    : "border-white/25 bg-white/12 text-white hover:bg-white/20"
                }`}
              >
                Ver ficha
              </Link>
            </div>
          </div>

          {/* Right Large Clean Product Spotlight */}
          <div className="lg:col-span-6">
            <Link
              href={`/producto/${active.slug}`}
              className={`block relative h-68 sm:h-80 lg:h-[360px] flex items-center justify-center group rounded-2xl ${
                isLight ? "bg-white/65 border border-white/80 shadow-inner" : ""
              }`}
            >
              {isLight ? (
                <div
                  aria-hidden="true"
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[70%] max-w-[320px] h-7 rounded-[50%] blur-md pointer-events-none"
                  style={{
                    background: isPromoHero
                      ? "radial-gradient(ellipse at center, rgba(234,88,12,0.22) 0%, transparent 72%)"
                      : "radial-gradient(ellipse at center, rgba(2,132,199,0.22) 0%, transparent 72%)",
                  }}
                />
              ) : (
                <>
                  {/* Luminous Studio Spotlight behind dark hardware */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: isPromoHero
                        ? "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.92) 0%, rgba(255,237,213,0.48) 36%, rgba(249,115,22,0.12) 58%, transparent 74%)"
                        : "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.48) 36%, rgba(56,189,248,0.14) 58%, transparent 74%)",
                    }}
                  />

                  {/* Circular Halo Ring */}
                  <div
                    aria-hidden="true"
                    className="absolute top-3 w-56 h-56 sm:w-72 sm:h-72 rounded-full pointer-events-none"
                    style={{
                      border: "2.5px solid rgba(255, 255, 255, 0.9)",
                      boxShadow: isPromoHero
                        ? "0 0 36px rgba(255,255,255,0.55), 0 0 28px rgba(249,115,22,0.35)"
                        : "0 0 36px rgba(255,255,255,0.55), 0 0 28px rgba(56,189,248,0.35)",
                    }}
                  />

                  {/* 3D Cylindrical Silver Pedestal */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[84%] max-w-[400px] h-14 pointer-events-none"
                  >
                    <div
                      className="absolute bottom-0 inset-x-0 h-10 rounded-[50%]"
                      style={{
                        background: "linear-gradient(90deg, #94A3B8 0%, #E2E8F0 35%, #FFFFFF 52%, #CBD5E1 75%, #94A3B8 100%)",
                        boxShadow: "0 12px 26px -4px rgba(0, 0, 0, 0.55), 0 0 18px rgba(255,255,255,0.55)",
                      }}
                    />
                    <div
                      className="absolute top-0 inset-x-0 h-10 rounded-[50%] border border-white"
                      style={{
                        background: "linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 70%, #CBD5E1 100%)",
                      }}
                    />
                  </div>
                </>
              )}

              {active.imageUrl ? (
                <img
                  data-carousel-hero-media
                  src={active.imageUrl}
                  alt={active.name}
                  className="relative z-10 w-[86%] h-[86%] max-h-[320px] -translate-y-1.5 object-contain"
                  style={{
                    filter: isLight
                      ? "drop-shadow(0 14px 20px rgba(15, 23, 42, 0.18))"
                      : "drop-shadow(0 18px 24px rgba(0, 0, 0, 0.45))",
                  }}
                />
              ) : (
                <span className={`relative z-10 text-xs ${isLight ? "text-slate-500" : "text-slate-200"}`}>
                  Sin imagen
                </span>
              )}

              <span
                className="absolute bottom-2 right-2 z-20 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm border"
                style={
                  isLight
                    ? {
                        backgroundColor: "#ECFDF5",
                        color: "#047857",
                        borderColor: "#6EE7B7",
                      }
                    : {
                        backgroundColor: "rgba(5, 8, 18, 0.88)",
                        color: "#34D399",
                        borderColor: "rgba(52, 211, 153, 0.45)",
                      }
                }
              >
                Stock: {active.stockAvailable} en Calle Oruro
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Live 5s Autoplay Progress Bar */}
      <div className={`relative z-30 h-1 w-full overflow-hidden ${isLight ? "bg-slate-200/80" : "bg-white/10"}`}>
        <div
          data-carousel-progress
          className="h-full w-full origin-left"
          style={{
            background: isPromoHero
              ? "linear-gradient(90deg, #F97316 0%, #EF4444 100%)"
              : "linear-gradient(90deg, #0284C7 0%, #00E5FF 100%)",
          }}
        />
      </div>

      {/* Bottom Interactive Slide Dots */}
      <div
        className="relative z-30 px-4 sm:px-6 py-2.5 border-t flex items-center justify-center gap-3 overflow-x-auto"
        style={
          isLight
            ? {
                borderColor: "rgba(148, 163, 184, 0.35)",
                backgroundColor: "rgba(255, 255, 255, 0.84)",
              }
            : {
                borderColor: "rgba(255, 255, 255, 0.14)",
                backgroundColor: "rgba(5, 8, 18, 0.72)",
              }
        }
      >
        <div className="flex items-center gap-1.5">
          {slides.map((s, idx) => {
            const isCurr = idx === safeIndex;
            const slideBf = s.promoPriceCents !== null && s.promoPriceCents < s.priceCents;
            return (
              <button
                key={s.id}
                type="button"
                data-sound="none"
                aria-label={`Ver slide ${idx + 1}: ${s.name}`}
                onClick={() => {
                  playClick();
                  directionRef.current = idx >= safeIndex ? 1 : -1;
                  setActiveIndex(idx);
                }}
                className="h-2.5 rounded-full transition-all"
                style={{
                  width: isCurr ? "28px" : "10px",
                  backgroundColor: isCurr
                    ? slideBf
                      ? "#F97316"
                      : isLight
                      ? "#0284C7"
                      : "#00E5FF"
                    : isLight
                    ? "rgba(15, 23, 42, 0.22)"
                    : "rgba(255, 255, 255, 0.25)",
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
