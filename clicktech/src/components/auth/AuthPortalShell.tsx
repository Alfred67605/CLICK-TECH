"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Activity,
  Cpu,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

gsap.registerPlugin(useGSAP);

export type AuthPortalMode = "client" | "admin";

interface AuthPortalShellProps {
  mode: AuthPortalMode;
  title: string;
  subtitle?: React.ReactNode;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M13.5 21v-7.6h2.55l.38-2.95H13.5V8.57c0-.85.24-1.43 1.46-1.43h1.56V4.5c-.27-.04-1.2-.12-2.28-.12-2.25 0-3.8 1.38-3.8 3.91v2.16H7.88v2.95h2.56V21h3.06Z" />
    </svg>
  );
}

function TwitterXIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M21.5 6.6c-.7.3-1.45.52-2.24.61.81-.48 1.43-1.25 1.72-2.16-.75.45-1.59.77-2.48.95a3.91 3.91 0 0 0-6.66 3.56A11.1 11.1 0 0 1 3.78 5.5a3.9 3.9 0 0 0 1.21 5.22c-.64-.02-1.25-.2-1.78-.49v.05a3.91 3.91 0 0 0 3.14 3.83c-.34.09-.7.14-1.07.14-.26 0-.52-.02-.77-.07a3.92 3.92 0 0 0 3.65 2.72A7.85 7.85 0 0 1 2.5 18.4 11.07 11.07 0 0 0 8.5 20.16c7.2 0 11.14-5.96 11.14-11.14 0-.17 0-.34-.01-.5.76-.55 1.43-1.24 1.87-1.92Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" className="fill-current stroke-none" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.2V8.8l5.2 3.2L10 15.2Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { name: "Facebook ClickTech", href: "https://www.facebook.com", Icon: FacebookIcon },
  { name: "Twitter ClickTech", href: "https://x.com", Icon: TwitterXIcon },
  { name: "Instagram ClickTech", href: "https://www.instagram.com", Icon: InstagramIcon },
  { name: "YouTube ClickTech", href: "https://www.youtube.com", Icon: YouTubeIcon },
];

const FLOATING_PARTS = [
  {
    src: "/images/products/ct-gpu-rtx4070s-dual.webp",
    alt: "",
    rotate: "-10deg",
    glow: "rgba(0, 229, 255, 0.45)",
  },
  {
    src: "/images/products/ct-cpu-r5-7600.webp",
    alt: "",
    rotate: "8deg",
    glow: "rgba(249, 115, 22, 0.45)",
  },
  {
    src: "/images/products/ct-ram-fury-32-d5.webp",
    alt: "",
    rotate: "-7deg",
    glow: "rgba(168, 85, 247, 0.45)",
  },
  {
    src: "/images/products/ct-mb-b650m-a-wifi.webp",
    alt: "",
    rotate: "9deg",
    glow: "rgba(56, 189, 248, 0.45)",
  },
];

export function AuthPortalShell({
  mode,
  title,
  subtitle,
  headerExtra,
  children,
  footer,
}: AuthPortalShellProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isAdmin = mode === "admin";

  const featurePills = isAdmin
    ? [
        { Icon: Activity, label: "Kardex & Stock" },
        { Icon: QrCode, label: "Validación QR" },
        { Icon: Wrench, label: "Taller Técnico" },
      ]
    : [
        { Icon: Cpu, label: "Hardware Verificado" },
        { Icon: MapPin, label: "Stock Real Potosí" },
        { Icon: ShieldCheck, label: "Garantía Directa" },
      ];

  useGSAP(
    () => {
      if (typeof window === "undefined") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 20, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }

      const floaters = gsap.utils.toArray<HTMLElement>("[data-auth-float]");
      floaters.forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -12 : 12,
          rotation: idx % 2 === 0 ? 3 : -3,
          duration: 3.2 + idx * 0.45,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  return (
    <section
      ref={rootRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-5 py-8 sm:px-8 lg:px-14"
      style={{ backgroundColor: "#050B1C" }}
    >
      {/* Ultra-Vivid Twilight Gaming & Tech Command Studio Scenes */}
      <img
        src="/images/auth/login-scene-client-v2.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-0" : "opacity-100"
        }`}
      />
      <img
        src="/images/auth/login-scene-admin-v2.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Directional Twilight Contrast Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(4, 9, 28, 0.78) 0%, rgba(7, 14, 38, 0.24) 48%, rgba(7, 13, 40, 0.65) 100%)",
        }}
      />

      {/* Ambient PCB Circuit Traces SVG Overlay along right edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 900"
        className="pointer-events-none hidden lg:block absolute right-0 top-0 h-full w-[320px] opacity-45"
        fill="none"
      >
        <path d="M420 95 H310 L265 140 V260 L215 310 H120" stroke="#00E5FF" strokeWidth="1.5" />
        <path d="M420 190 H345 L305 230 V430 L260 475 H175" stroke="#38BDF8" strokeWidth="1.2" />
        <path d="M420 580 H330 L290 620 V740 L240 790 H130" stroke="#A855F7" strokeWidth="1.4" />
        <path d="M420 710 H355 L315 750 V845" stroke="#00E5FF" strokeWidth="1.2" />
        <circle cx="120" cy="310" r="4" fill="#00E5FF" />
        <circle cx="175" cy="475" r="3.5" fill="#38BDF8" />
        <circle cx="130" cy="790" r="4" fill="#D946EF" />
        <circle cx="315" cy="845" r="3.5" fill="#00E5FF" />
      </svg>

      {/* Floating Hardware Perimeter Column (far-right edge on xl+ screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex flex-col justify-between items-center absolute right-4 2xl:right-8 top-10 bottom-10 w-24 z-10"
      >
        {FLOATING_PARTS.map((part) => (
          <div
            key={part.src}
            data-auth-float
            className="w-20 h-20 2xl:w-24 2xl:h-24 rounded-2xl border border-white/15 bg-slate-950/40 backdrop-blur-md p-2 flex items-center justify-center shadow-2xl"
            style={{
              transform: `rotate(${part.rotate})`,
              boxShadow: `0 14px 32px rgba(0,0,0,0.45), 0 0 22px ${part.glow}`,
            }}
          >
            <img
              src={part.src}
              alt={part.alt}
              className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
            />
          </div>
        ))}
      </div>

      {/* Main Split Stage */}
      <div className="relative z-20 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* LEFT COLUMN: Single Large ClickTech Emblem (no duplicate text) + Feature Pills + Socials */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 lg:pb-20">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/35 bg-slate-950/50 backdrop-blur-md text-[11px] font-bold uppercase tracking-widest text-cyan-200 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" />
            Portal ClickTech · Potosí
          </span>

          {/* Enlarged single brand emblem (already contains "CLICKTECH" typography) */}
          <div className="relative py-1">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-full blur-2xl opacity-45 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(0,229,255,0.55) 0%, rgba(168,85,247,0.3) 55%, transparent 75%)",
              }}
            />
            <img
              src="/brand/logo_trimmed.png"
              alt="ClickTech"
              className="relative z-10 h-28 sm:h-32 lg:h-40 w-auto object-contain drop-shadow-[0_0_38px_rgba(0,229,255,0.65)]"
            />
          </div>

          <h2 className="font-heading text-2xl sm:text-3xl lg:text-[32px] font-extrabold italic tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] leading-tight">
            {isAdmin ? "Control total en tiempo real" : "Potencia tu mundo digital"}
          </h2>

          <div className="flex items-center gap-3 max-w-md">
            <span className="hidden sm:block w-12 h-1.5 -skew-x-12 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] shadow-[0_0_16px_rgba(0,229,255,0.85)] shrink-0" />
            <p className="text-xs sm:text-base font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              {isAdmin
                ? "Gestión, inventario y panel operativo de ClickTech."
                : "Computadoras, componentes y tecnología a tu alcance."}
            </p>
          </div>

          {/* 3 Translucent Glowing Feature Pills */}
          <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-0.5">
            {featurePills.map(({ Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 bg-slate-950/45 backdrop-blur-md text-xs font-semibold text-white/95 shadow-sm"
              >
                <Icon className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                <span>{label}</span>
              </span>
            ))}
          </div>

          {/* 4 Crisp Circular Social Icons */}
          <div className="flex items-center gap-3 pt-1">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                title={name}
                className="w-9 h-9 rounded-full bg-white text-slate-900 hover:bg-[#00E5FF] hover:text-slate-950 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-0.5 flex items-center justify-center"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Specular HUD Frosted Glassmorphism Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end xl:pr-16">
          <div
            ref={cardRef}
            className="relative w-full max-w-[445px] p-[1.5px] rounded-[26px] bg-gradient-to-br from-[#00F0FF] via-[#60A5FA]/85 to-[#D946EF] shadow-[0_0_55px_rgba(0,229,255,0.3),0_26px_70px_rgba(0,0,0,0.68)]"
          >
            {/* 4 Luminous HUD Corner Brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 border-[#00F0FF] rounded-tl-xl drop-shadow-[0_0_8px_#00F0FF]" />
            <span aria-hidden="true" className="pointer-events-none absolute -top-1.5 -right-1.5 w-6 h-6 border-t-2 border-r-2 border-[#38BDF8] rounded-tr-xl drop-shadow-[0_0_8px_#38BDF8]" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-2 border-l-2 border-[#818CF8] rounded-bl-xl drop-shadow-[0_0_8px_#818CF8]" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 border-[#E879F9] rounded-br-xl drop-shadow-[0_0_8px_#E879F9]" />

            <div className="relative w-full rounded-[24.5px] bg-gradient-to-br from-[#0F2C5C]/70 via-[#071B3B]/80 to-[#1D1147]/76 backdrop-blur-2xl px-6 py-7 sm:px-8 sm:py-8 text-white overflow-hidden">
              {/* Top Holographic Shimmer Beam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#00F0FF] to-transparent opacity-90"
              />

              {/* Subtle Internal Micro-Grid Texture */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              {/* Top-left inner specular glass highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full opacity-35 blur-2xl"
                style={{
                  background: "radial-gradient(circle, rgba(0,229,255,0.65), transparent 70%)",
                }}
              />

              <div className="relative z-10">
                {headerExtra && <div className="mb-4">{headerExtra}</div>}

                {/* Security Status Pill */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-400/30 bg-emerald-950/45 text-[10px] font-bold uppercase tracking-wider text-emerald-200 mb-3">
                  <Lock className="w-3 h-3 text-emerald-300" />
                  <span>Acceso cifrado · Sesión protegida</span>
                </div>

                <div className="space-y-1.5 mb-5">
                  <h1 className="font-display text-2xl sm:text-[27px] font-extrabold tracking-tight text-white">
                    {title}
                  </h1>
                  <div className="w-12 h-1 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] shadow-[0_0_12px_rgba(0,229,255,0.75)]" />
                  {subtitle && (
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed pt-0.5">
                      {subtitle}
                    </p>
                  )}
                </div>

                {children}

                {footer && (
                  <div className="mt-5 pt-4 border-t border-white/15">{footer}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
