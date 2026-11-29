"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Cpu, MapPin, Moon, ShieldCheck, Sparkles, Sun, Truck } from "lucide-react";
import { useUISound } from "@/hooks/useUISound";

gsap.registerPlugin(useGSAP);

export type AuthPortalMode = "client" | "admin";
export type AuthSurface = "light" | "dark";

interface AuthSurfaceContextValue {
  surface: AuthSurface;
  mode: AuthPortalMode;
}

const AuthSurfaceContext = createContext<AuthSurfaceContextValue>({
  surface: "light",
  mode: "client",
});

export function useAuthSurface() {
  return useContext(AuthSurfaceContext);
}

interface ShowcaseSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  specs: string[];
}

const CLIENT_SLIDES: ShowcaseSlide[] = [
  {
    id: "pc-equilibrada",
    badge: "Más vendida",
    title: "PC Gamer Equilibrada",
    subtitle: "Lista para 1080p/1440p Ultra con ensamblaje y garantía en Potosí.",
    image: "/images/products/ct-pc-equilibrada.webp",
    specs: ["Ryzen 5 5600", "RTX 4060 8GB", "16GB DDR4"],
  },
  {
    id: "pc-estudio",
    badge: "Trabajo & Diseño",
    title: "PC Workstation Estudio",
    subtitle: "Flujo continuo para arquitectura, edición, ingeniería y oficina.",
    image: "/images/products/ct-pc-estudio.webp",
    specs: ["Alto Rendimiento", "SSD NVMe 1TB", "Silenciosa"],
  },
  {
    id: "lap-nitro",
    badge: "Portátil Pro",
    title: "Laptop Gamer Nitro V15",
    subtitle: "Potencia dedicada RTX lista para despacho inmediato o recojo.",
    image: "/images/products/ct-lap-nitro-v15.webp",
    specs: ["RTX 4060", "144Hz FHD", "Stock Potosí"],
  },
  {
    id: "gpu-4070s",
    badge: "Gráfica Pro",
    title: "RTX 4070 Super Dual",
    subtitle: "Upgrade gráfico verificado con compatibilidad y soporte local.",
    image: "/images/products/ct-gpu-rtx4070s-dual.webp",
    specs: ["12GB GDDR6X", "DLSS 3.5", "Garantía Local"],
  },
];

const ADMIN_SLIDES: ShowcaseSlide[] = [
  {
    id: "admin-armados",
    badge: "Inventario Real",
    title: "Gestión de Equipos & Armados",
    subtitle: "Control de stock en tienda central, reservas de 30m y movimientos kardex.",
    image: "/images/products/ct-pc-estudio.webp",
    specs: ["Stock Calle Oruro", "Reservas 30m", "Kardex"],
  },
  {
    id: "admin-pedidos",
    badge: "Pedidos & QR",
    title: "Monitores & Periféricos",
    subtitle: "Validación de comprobantes QR, rutas Potosí y envíos nacionales.",
    image: "/images/products/ct-mon-odyssey-g5.webp",
    specs: ["Comprobantes", "Despacho Potosí", "Nacional"],
  },
  {
    id: "admin-taller",
    badge: "Servicio Técnico",
    title: "Componentes & Taller",
    subtitle: "Cotizaciones por versión, seguimiento transparente y auditoría.",
    image: "/images/products/ct-cpu-r5-7600.webp",
    specs: ["Cotizaciones", "Garantías", "Auditoría"],
  },
];

interface AuthPortalShellProps {
  mode: AuthPortalMode;
  title: string;
  subtitle: string;
  badge?: string;
  maxWidthClass?: string;
  surface?: AuthSurface;
  onToggleSurface?: () => void;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthPortalShell({
  mode,
  title,
  subtitle,
  badge,
  maxWidthClass = "max-w-[445px]",
  surface: controlledSurface,
  onToggleSurface,
  headerExtra,
  children,
  footer,
}: AuthPortalShellProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { playClick } = useUISound();

  const [internalSurface, setInternalSurface] = useState<AuthSurface>("light");
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const surface = controlledSurface ?? internalSurface;
  const isLight = surface === "light";
  const isAdmin = mode === "admin";

  const slides = isAdmin ? ADMIN_SLIDES : CLIENT_SLIDES;
  const activeSlide = slides[slideIndex % slides.length];

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  useGSAP(
    () => {
      if (typeof window === "undefined") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!cardRef.current) return;

      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.975 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: cardRef, dependencies: [] }
  );

  function handleToggleSurface() {
    playClick();
    if (onToggleSurface) {
      onToggleSurface();
    } else {
      setInternalSurface((prev) => (prev === "light" ? "dark" : "light"));
    }
  }

  return (
    <AuthSurfaceContext.Provider value={{ surface, mode }}>
      <section
        className="relative w-full min-h-[calc(100vh-4.5rem)] overflow-hidden flex items-center justify-center px-4 py-6 lg:py-8 transition-colors duration-500"
        style={{
          backgroundColor: isLight
            ? isAdmin
              ? "#E6ECFF"
              : "#EAF2FF"
            : isAdmin
            ? "#090418"
            : "#003996",
        }}
      >
        {/* Full-bleed 4-layer studio wallpapers (bright daylight + deep cosmic/cobalt) */}
        <img
          src="/images/auth/login-bg-client-light.webp"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            isLight && !isAdmin ? "opacity-100" : "opacity-0"
          }`}
        />
        <img
          src="/images/auth/login-bg-admin-light.webp"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            isLight && isAdmin ? "opacity-100" : "opacity-0"
          }`}
        />
        <img
          src="/images/auth/login-bg-client.webp"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            !isLight && !isAdmin ? "opacity-100" : "opacity-0"
          }`}
        />
        <img
          src="/images/auth/login-bg-admin.webp"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            !isLight && isAdmin ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Ambient radial contrast wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: isLight
              ? isAdmin
                ? "radial-gradient(circle at 35% 45%, rgba(255, 255, 255, 0.35) 0%, rgba(214, 224, 255, 0.42) 100%)"
                : "radial-gradient(circle at 35% 45%, rgba(255, 255, 255, 0.3) 0%, rgba(208, 229, 255, 0.38) 100%)"
              : isAdmin
              ? "radial-gradient(circle at 50% 45%, rgba(16, 11, 44, 0.25) 0%, rgba(6, 3, 20, 0.72) 100%)"
              : "radial-gradient(circle at 50% 45%, rgba(0, 66, 175, 0.14) 0%, rgba(0, 26, 84, 0.56) 100%)",
          }}
        />

        {/* Outer Fused Showcase Frame */}
        <div
          className={`relative z-10 w-full max-w-6xl rounded-[32px] border p-4 sm:p-6 lg:p-9 transition-all duration-500 ${
            isLight
              ? isAdmin
                ? "border-indigo-200/80 bg-white/55 backdrop-blur-xl shadow-[0_28px_90px_rgba(37,52,118,0.14)]"
                : "border-white/90 bg-white/55 backdrop-blur-xl shadow-[0_28px_90px_rgba(12,62,158,0.14)]"
              : isAdmin
              ? "border-indigo-400/20 bg-[#0D0824]/35 backdrop-blur-md shadow-[0_32px_100px_rgba(4,2,20,0.65)]"
              : "border-white/25 bg-[#002D7D]/25 backdrop-blur-md shadow-[0_32px_100px_rgba(0,18,66,0.45)]"
          }`}
        >
          {/* Top-right ambiance toggle bar */}
          <div className="flex items-center justify-between gap-3 mb-4 lg:mb-5">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                isLight
                  ? isAdmin
                    ? "bg-indigo-50/90 border-indigo-200 text-indigo-800"
                    : "bg-sky-50/95 border-sky-200 text-[#0046B8]"
                  : "bg-white/10 border-white/20 text-white/90"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ClickTech Potosí · Calle Oruro</span>
            </div>

            <button
              type="button"
              data-sound="none"
              onClick={handleToggleSurface}
              aria-label={isLight ? "Cambiar a fondo oscuro" : "Cambiar a fondo claro"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                isLight
                  ? "bg-white/90 hover:bg-white border-slate-200 text-slate-700 shadow-sm"
                  : "bg-white/15 hover:bg-white/25 border-white/25 text-white"
              }`}
            >
              {isLight ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Fondo Oscuro</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span>Fondo Claro</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
            {/* LEFT COLUMN: Real ClickTech PC & Hardware Showcase */}
            <div
              className="lg:col-span-6 space-y-4"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              {/* Compact Mobile Hardware Strip */}
              <div
                className={`lg:hidden flex items-center gap-3 p-3 rounded-2xl border ${
                  isLight
                    ? "bg-white/85 border-slate-200/80 text-slate-900 shadow-sm"
                    : "bg-white/10 border-white/20 text-white"
                }`}
              >
                <div
                  className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 p-1.5 ${
                    isLight ? "bg-sky-50" : "bg-white/10"
                  }`}
                >
                  <img
                    src={activeSlide.image}
                    alt={activeSlide.title}
                    className="w-full h-full object-contain drop-shadow"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-0.5 ${
                      isLight
                        ? isAdmin
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-sky-100 text-[#0052CC]"
                        : "bg-cyan-400/20 text-cyan-200"
                    }`}
                  >
                    {activeSlide.badge}
                  </span>
                  <p className="font-display text-sm font-bold truncate">
                    {activeSlide.title}
                  </p>
                  <p
                    className={`text-[11px] truncate ${
                      isLight ? "text-slate-600" : "text-white/75"
                    }`}
                  >
                    {activeSlide.specs.join(" · ")}
                  </p>
                </div>
              </div>

              {/* Desktop Full Showcase */}
              <div className="hidden lg:block space-y-5">
                <div className="space-y-2">
                  <h2
                    className={`font-display text-3xl xl:text-[34px] font-extrabold leading-tight tracking-tight ${
                      isLight ? "text-slate-900" : "text-white"
                    }`}
                  >
                    {isAdmin
                      ? "Centro Operativo ClickTech"
                      : "Potencia y tecnología a tu medida"}
                  </h2>
                  <p
                    className={`text-sm leading-relaxed max-w-lg ${
                      isLight ? "text-slate-600" : "text-white/80"
                    }`}
                  >
                    {isAdmin
                      ? "Supervisa pedidos, validación QR, inventario en tienda central y cotizaciones técnicas desde una sola consola."
                      : "Armado profesional de PCs Gamer y Workstations con compatibilidad verificada, stock real en Potosí y envíos seguros a toda Bolivia."}
                  </p>
                </div>

                {/* Elevated Bright/Studio Hardware Card */}
                <div
                  className={`relative rounded-[26px] border p-5 overflow-hidden transition-all duration-500 ${
                    isLight
                      ? isAdmin
                        ? "bg-gradient-to-br from-white/95 via-[#F4F6FF]/95 to-[#E5EBFF]/95 border-indigo-200/80 shadow-[0_20px_50px_rgba(49,46,129,0.12)]"
                        : "bg-gradient-to-br from-white/95 via-[#F3F8FF]/95 to-[#DFEDFF]/95 border-white shadow-[0_20px_50px_rgba(0,70,184,0.12)]"
                      : isAdmin
                      ? "bg-gradient-to-br from-[#16103A]/85 via-[#110C2E]/85 to-[#09061C]/90 border-cyan-400/25 shadow-[0_20px_50px_rgba(4,2,20,0.55)]"
                      : "bg-gradient-to-br from-[#062C7A]/75 via-[#03205E]/80 to-[#021542]/85 border-white/25 shadow-[0_20px_50px_rgba(0,12,48,0.5)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isLight
                          ? isAdmin
                            ? "bg-indigo-600 text-white"
                            : "bg-[#0052CC] text-white"
                          : "bg-cyan-400/20 text-cyan-200 border border-cyan-300/30"
                      }`}
                    >
                      {activeSlide.badge}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isLight ? "text-slate-500" : "text-white/65"
                      }`}
                    >
                      {(slideIndex % slides.length) + 1} / {slides.length}
                    </span>
                  </div>

                  {/* Floating Cutout Image */}
                  <div className="relative h-52 xl:h-56 flex items-center justify-center my-1">
                    <div
                      aria-hidden="true"
                      className="absolute bottom-2 w-48 h-7 rounded-full blur-xl opacity-55"
                      style={{
                        background: isLight
                          ? isAdmin
                            ? "radial-gradient(circle, rgba(79,70,229,0.35), transparent 70%)"
                            : "radial-gradient(circle, rgba(0,102,255,0.32), transparent 70%)"
                          : "radial-gradient(circle, rgba(56,189,248,0.42), transparent 70%)",
                      }}
                    />
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      className="relative z-10 max-h-48 xl:max-h-52 w-auto object-contain drop-shadow-[0_18px_26px_rgba(15,23,42,0.28)] transition-all duration-500"
                    />
                  </div>

                  {/* Caption & Spec Chips */}
                  <div className="space-y-2.5 pt-2">
                    <div>
                      <h3
                        className={`font-display text-lg font-extrabold ${
                          isLight ? "text-slate-900" : "text-white"
                        }`}
                      >
                        {activeSlide.title}
                      </h3>
                      <p
                        className={`text-xs ${
                          isLight ? "text-slate-600" : "text-white/75"
                        }`}
                      >
                        {activeSlide.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {activeSlide.specs.map((spec) => (
                          <span
                            key={spec}
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${
                              isLight
                                ? "bg-white/95 border-slate-200/90 text-slate-700"
                                : "bg-white/10 border-white/15 text-white/90"
                            }`}
                          >
                            {spec}
                          </span>
                        ))}
                      </div>

                      {/* Slide Switcher Dots */}
                      <div className="flex items-center gap-1.5">
                        {slides.map((s, idx) => {
                          const active = idx === slideIndex % slides.length;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              data-sound="none"
                              aria-label={`Ver ${s.title}`}
                              onClick={() => {
                                playClick();
                                setSlideIndex(idx);
                              }}
                              className={`h-2 rounded-full transition-all cursor-pointer ${
                                active
                                  ? isLight
                                    ? isAdmin
                                      ? "w-6 bg-indigo-600"
                                      : "w-6 bg-[#0052CC]"
                                    : "w-6 bg-cyan-300"
                                  : isLight
                                  ? "w-2 bg-slate-300 hover:bg-slate-400"
                                  : "w-2 bg-white/30 hover:bg-white/55"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3 Trust Badges */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { icon: ShieldCheck, text: "Garantía verificada" },
                    { icon: MapPin, text: "Calle Oruro · Potosí" },
                    { icon: Truck, text: "Envíos a Bolivia" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.text}
                        className={`rounded-xl border px-3 py-2 flex items-center gap-2 text-[11px] font-semibold ${
                          isLight
                            ? "bg-white/80 border-slate-200/80 text-slate-700"
                            : "bg-white/10 border-white/15 text-white/85"
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isLight
                              ? isAdmin
                                ? "text-indigo-600"
                                : "text-[#0052CC]"
                              : "text-cyan-300"
                          }`}
                        />
                        <span className="truncate">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Floating Frosted Glassmorphism Auth Card */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div
                ref={cardRef}
                className={`w-full ${maxWidthClass} rounded-[28px] border backdrop-blur-2xl p-5 sm:p-8 transition-all duration-500 ${
                  isLight
                    ? isAdmin
                      ? "bg-white/88 border-indigo-100 text-slate-900 shadow-[0_24px_75px_rgba(37,52,118,0.16)]"
                      : "bg-white/85 border-white text-slate-900 shadow-[0_24px_75px_rgba(12,62,158,0.16)]"
                    : isAdmin
                    ? "bg-[#0B0820]/82 border-cyan-400/25 text-white shadow-[0_28px_90px_rgba(6,2,28,0.75)]"
                    : "bg-white/[0.13] border-white/30 text-white shadow-[0_28px_90px_rgba(0,12,48,0.5)]"
                }`}
              >
                {/* Top brand header */}
                <div className="flex flex-col items-center text-center gap-2.5 mb-5">
                  <div
                    className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border backdrop-blur-md ${
                      isLight
                        ? "bg-slate-900 text-white border-slate-800 shadow-sm"
                        : "bg-slate-950/45 text-white border-white/15"
                    }`}
                  >
                    <img
                      src="/brand/logo_trimmed.png"
                      alt="ClickTech"
                      className="h-5 w-auto object-contain"
                    />
                    {badge && (
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isAdmin
                            ? "bg-gradient-to-r from-violet-500/45 to-cyan-500/45 text-cyan-200 border border-cyan-400/30"
                            : "bg-sky-400/25 text-sky-200 border border-sky-300/30"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </div>

                  {headerExtra && <div className="w-full pt-1">{headerExtra}</div>}

                  <div className="space-y-1 pt-0.5">
                    <h1
                      className={`font-display text-2xl sm:text-[26px] font-extrabold tracking-tight ${
                        isLight ? "text-slate-900" : "text-white"
                      }`}
                    >
                      {title}
                    </h1>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed max-w-sm mx-auto ${
                        isLight ? "text-slate-600" : "text-white/80"
                      }`}
                    >
                      {subtitle}
                    </p>
                  </div>
                </div>

                {/* Primary interactive form slot */}
                {children}

                {/* Optional footer links / quick access */}
                {footer && (
                  <div
                    className={`mt-5 pt-4 border-t ${
                      isLight ? "border-slate-200/85" : "border-white/15"
                    }`}
                  >
                    {footer}
                  </div>
                )}

                {/* Tiny desktop badge note inside card footer for subtle craftsmanship */}
                <div className="sr-only">
                  <Cpu className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AuthSurfaceContext.Provider>
  );
}
