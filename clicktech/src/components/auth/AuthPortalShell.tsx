"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Activity,
  Cpu,
  MapPin,
  QrCode,
  ShieldCheck,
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
            "linear-gradient(95deg, rgba(4, 9, 28, 0.78) 0%, rgba(7, 14, 38, 0.24) 48%, rgba(7, 13, 40, 0.62) 100%)",
        }}
      />

      {/* Main Split Stage */}
      <div className="relative z-20 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* LEFT COLUMN: Enlarged ClickTech Emblem + Exact Brand Slogan + Feature Pills + Socials */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5 lg:pb-12">
          {/* Enlarged single brand emblem (already contains "CLICKTECH" typography) */}
          <div className="relative py-1">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-full blur-2xl opacity-50 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(0,229,255,0.6) 0%, rgba(168,85,247,0.32) 55%, transparent 75%)",
              }}
            />
            <img
              src="/brand/logo_trimmed.png"
              alt="ClickTech — Tecnología a tu medida"
              className="relative z-10 h-36 sm:h-44 lg:h-52 w-auto object-contain drop-shadow-[0_0_42px_rgba(0,229,255,0.68)]"
            />
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-extrabold italic tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] leading-tight">
            Tecnología a tu medida
          </h2>

          <div className="flex items-center gap-3 max-w-md">
            <span className="hidden sm:block w-14 h-1.5 -skew-x-12 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] shadow-[0_0_16px_rgba(0,229,255,0.85)] shrink-0" />
            <p className="text-sm sm:text-base font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              {isAdmin
                ? "Gestión, inventario y panel comercial de ClickTech."
                : "Computadoras, componentes y soluciones profesionales en Potosí."}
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

        {/* RIGHT COLUMN: Clean Luminous Frosted Glassmorphism Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            ref={cardRef}
            className="relative w-full max-w-[445px] rounded-[28px] border border-white/45 bg-gradient-to-br from-[#3B6EA8]/42 via-[#1D3E73]/38 to-[#432B7A]/44 backdrop-blur-2xl px-6 py-7 sm:px-9 sm:py-8 text-white overflow-hidden"
            style={{
              boxShadow:
                "0 0 42px rgba(0, 229, 255, 0.22), 0 28px 70px rgba(2, 6, 23, 0.62), inset 0 1px 1px rgba(255, 255, 255, 0.5)",
            }}
          >
            {/* Corner Ambient Light Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full opacity-45 blur-2xl"
              style={{
                background: "radial-gradient(circle, rgba(0,240,255,0.7), transparent 70%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 w-60 h-60 rounded-full opacity-40 blur-2xl"
              style={{
                background: "radial-gradient(circle, rgba(168,85,247,0.65), transparent 70%)",
              }}
            />

            <div className="relative z-10">
              {headerExtra && <div className="mb-5">{headerExtra}</div>}

              <div className="space-y-2 mb-6">
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
                  {title}
                </h1>
                <div className="w-14 h-1.5 rounded-full bg-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.85)]" />
                {subtitle && (
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed pt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}

              {footer && (
                <div className="mt-6 pt-4 border-t border-white/20">{footer}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
