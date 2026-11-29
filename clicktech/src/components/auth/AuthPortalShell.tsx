"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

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
  {
    name: "Facebook ClickTech",
    href: "https://www.facebook.com",
    Icon: FacebookIcon,
  },
  {
    name: "Twitter ClickTech",
    href: "https://x.com",
    Icon: TwitterXIcon,
  },
  {
    name: "Instagram ClickTech",
    href: "https://www.instagram.com",
    Icon: InstagramIcon,
  },
  {
    name: "YouTube ClickTech",
    href: "https://www.youtube.com",
    Icon: YouTubeIcon,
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
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-5 py-8 sm:px-8 lg:px-14"
      style={{ backgroundColor: "#07162B" }}
    >
      {/* Photorealistic ClickTech Studio Scenes */}
      <img
        src="/images/auth/login-scene-client.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-0" : "opacity-100"
        }`}
      />
      <img
        src="/images/auth/login-scene-admin.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isAdmin ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Balanced edge-protection scrim keeping bright room highlights luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(6, 18, 38, 0.72) 0%, rgba(7, 22, 43, 0.24) 48%, rgba(6, 18, 38, 0.52) 100%)",
        }}
      />

      {/* Clean Full-Viewport Split Container */}
      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* LEFT COLUMN: Clean ClickTech Brand + Tagline + 4 Circular Social Icons */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 lg:pb-16">
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-start gap-3">
            <img
              src="/brand/logo_trimmed.png"
              alt="ClickTech"
              className="h-14 sm:h-16 lg:h-20 w-auto object-contain drop-shadow-[0_6px_26px_rgba(0,229,255,0.45)]"
            />
            <div className="font-display text-3xl sm:text-4xl lg:text-[44px] font-black tracking-wide leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
              <span className="text-white">CLICK</span>
              <span className="text-[#00E5FF]">TECH</span>
            </div>
          </div>

          <p className="text-sm sm:text-lg lg:text-xl font-medium text-white/95 max-w-sm leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
            {isAdmin
              ? "Gestión y administración de la tienda"
              : "Computadoras, componentes y tecnología a tu alcance"}
          </p>

          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] shadow-[0_0_16px_rgba(0,229,255,0.75)]" />

          {/* 4 Crisp Circular Social Icons (matching user reference) */}
          <div className="flex items-center gap-3 pt-1">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                title={name}
                className="w-9 h-9 rounded-full bg-white text-slate-900 hover:bg-[#00E5FF] hover:text-slate-950 shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 flex items-center justify-center"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Translucent Neon-Rim Glassmorphism Auth Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            ref={cardRef}
            className="w-full max-w-[440px] p-[1.5px] rounded-[26px] bg-gradient-to-br from-[#00E5FF] via-[#38BDF8]/80 to-[#A855F7] shadow-[0_0_45px_rgba(0,229,255,0.22),0_24px_65px_rgba(0,0,0,0.6)]"
          >
            <div className="w-full rounded-[24.5px] bg-[#061B38]/72 backdrop-blur-xl px-6 py-7 sm:px-8 sm:py-8 text-white">
              {headerExtra && <div className="mb-5">{headerExtra}</div>}

              <div className="space-y-1.5 mb-5">
                <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
                  {title}
                </h1>
                {isAdmin && (
                  <div className="w-12 h-1 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]" />
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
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
    </section>
  );
}
