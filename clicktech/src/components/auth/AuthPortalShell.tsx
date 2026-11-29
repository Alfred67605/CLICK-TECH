"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type AuthPortalMode = "client" | "admin";

interface AuthPortalShellProps {
  mode: AuthPortalMode;
  title: string;
  subtitle: string;
  badge?: string;
  maxWidthClass?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthPortalShell({
  mode,
  title,
  subtitle,
  badge,
  maxWidthClass = "max-w-[440px]",
  headerExtra,
  children,
  footer,
}: AuthPortalShellProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isAdmin = mode === "admin";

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

  return (
    <section
      className="relative w-full min-h-[calc(100vh-4.5rem)] overflow-hidden flex items-center justify-center px-4 py-8 sm:py-12"
      style={{
        backgroundColor: isAdmin ? "#090418" : "#003996",
      }}
    >
      {/* Full-bleed atmospheric 3D wallpapers (both pre-rendered for instant smooth mode transitions) */}
      <img
        src="/images/auth/login-bg-client.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-0" : "opacity-100"
        }`}
      />
      <img
        src="/images/auth/login-bg-admin.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Ambient radial vignette & rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: isAdmin
            ? "radial-gradient(circle at 50% 45%, rgba(16, 11, 44, 0.25) 0%, rgba(6, 3, 20, 0.72) 100%)"
            : "radial-gradient(circle at 50% 45%, rgba(0, 66, 175, 0.14) 0%, rgba(0, 26, 84, 0.56) 100%)",
        }}
      />

      {/* Outer translucent glass stage (echoing reference showcase frame on tablet/desktop) */}
      <div
        className={`relative z-10 w-full max-w-5xl md:rounded-[34px] md:border md:p-8 lg:p-12 flex items-center justify-center transition-colors duration-500 ${
          isAdmin
            ? "md:border-indigo-400/20 md:bg-[#0D0824]/30 md:backdrop-blur-[3px] md:shadow-[0_32px_100px_rgba(4,2,20,0.65)]"
            : "md:border-white/20 md:bg-[#002D7D]/20 md:backdrop-blur-[3px] md:shadow-[0_32px_100px_rgba(0,18,66,0.45)]"
        }`}
      >
        {/* Main centered frosted glass card */}
        <div
          ref={cardRef}
          className={`w-full ${maxWidthClass} rounded-[28px] border backdrop-blur-2xl p-5 sm:p-8 text-white transition-all duration-500 ${
            isAdmin
              ? "bg-[#0B0820]/78 border-cyan-400/25 shadow-[0_28px_90px_rgba(6,2,28,0.75)]"
              : "bg-white/[0.13] border-white/30 shadow-[0_28px_90px_rgba(0,12,48,0.5)]"
          }`}
        >
          {/* Top brand header */}
          <div className="flex flex-col items-center text-center gap-3 mb-5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-950/35 border border-white/15 backdrop-blur-md">
              <img
                src="/brand/logo_trimmed.png"
                alt="ClickTech"
                className="h-6 w-auto object-contain"
              />
              {badge && (
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isAdmin
                      ? "bg-gradient-to-r from-violet-500/35 to-cyan-500/35 text-cyan-200 border border-cyan-400/30"
                      : "bg-sky-400/25 text-sky-100 border border-sky-200/30"
                  }`}
                >
                  {badge}
                </span>
              )}
            </div>

            {headerExtra && <div className="w-full pt-1">{headerExtra}</div>}

            <div className="space-y-1 pt-0.5">
              <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-sm mx-auto">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Primary interactive form slot */}
          {children}

          {/* Optional footer links / quick access */}
          {footer && <div className="mt-5 pt-4 border-t border-white/15">{footer}</div>}
        </div>
      </div>
    </section>
  );
}
