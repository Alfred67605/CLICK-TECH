"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { AuthPortalShell, type AuthPortalMode } from "./AuthPortalShell";

const REMEMBER_EMAIL_KEY = "clicktech_remembered_email";

function subscribeNoop() {
  return () => {};
}

function getSavedEmailSnapshot(): string {
  try {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

export function LoginPortalClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notify } = useStore();
  const { playClick, playTransition, playSuccess, playError } = useUISound();

  const savedEmail = useSyncExternalStore(
    subscribeNoop,
    getSavedEmailSnapshot,
    () => ""
  );

  const [manualMode, setManualMode] = useState<AuthPortalMode | null>(null);
  const mode: AuthPortalMode =
    manualMode ?? (searchParams.get("mode") === "admin" ? "admin" : "client");

  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [rememberDraft, setRememberDraft] = useState<boolean | null>(null);
  const email = emailDraft ?? savedEmail;
  const rememberEmail = rememberDraft ?? Boolean(savedEmail);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = mode === "admin";

  function switchMode(nextMode: AuthPortalMode) {
    if (nextMode === mode) return;
    playTransition();
    setErrorMsg(null);
    setManualMode(nextMode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Error al iniciar sesión.";
        playError();
        setErrorMsg(msg);
        notify(msg, "error");
        return;
      }

      try {
        if (rememberEmail) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      playSuccess();
      notify(`Sesión iniciada como ${data.user.name}.`, "success");

      const target =
        data.user.role === "ADMIN" ||
        data.user.role === "SALES" ||
        data.user.role === "TECH"
          ? "/admin"
          : "/cuenta";
      router.push(target);
      router.refresh();
    } catch {
      const msg = "No pudimos conectar con el servidor. Intenta nuevamente.";
      playError();
      setErrorMsg(msg);
      notify(msg, "error");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/45 bg-slate-950/35 text-white placeholder:text-slate-300/75 text-sm focus:outline-none focus:border-[#00E5FF] focus:ring-2 focus:ring-[#00E5FF]/30 transition-all";

  const roleSwitcher = (
    <div className="space-y-2">
      <div
        role="tablist"
        aria-label="Tipo de acceso"
        className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-white/20 bg-slate-950/40"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isAdmin}
          data-sound="none"
          onClick={() => switchMode("client")}
          className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            !isAdmin
              ? "bg-gradient-to-r from-[#00E5FF] to-[#2563EB] text-slate-950 shadow-md"
              : "text-white/75 hover:text-white"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Usuario / Cliente
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isAdmin}
          data-sound="none"
          onClick={() => switchMode("admin")}
          className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            isAdmin
              ? "bg-gradient-to-r from-[#00E5FF] via-[#4F46E5] to-[#A855F7] text-white shadow-md"
              : "text-white/75 hover:text-white"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Administrador
        </button>
      </div>
      <div className="rounded-lg border border-white/15 bg-slate-950/40 px-3 py-1.5 text-[11px] font-medium text-cyan-200 text-center">
        {isAdmin
          ? "Destino Staff → Panel Administrativo, Edición de Productos y Analítica GA4"
          : "Destino Cliente → Tienda, Mis Pedidos, Cotizaciones y Garantías"}
      </div>
    </div>
  );

  const footerContent = isAdmin ? (
    <div className="space-y-3 text-center">
      <Link
        href="/"
        className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#00E5FF] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Volver a la tienda
      </Link>

      <details className="rounded-xl border border-white/15 bg-slate-950/35 px-3 py-2 text-left text-[11px] text-white/75">
        <summary className="cursor-pointer font-semibold text-white/90 select-none">
          Cuentas locales de demostración
        </summary>
        <p className="mt-1.5 leading-relaxed">
          Por seguridad, las contraseñas locales no se incrustan en el código. Consulta las credenciales del seed en{" "}
          <code className="px-1 py-0.5 rounded bg-black/40 text-cyan-200">
            .dev-credentials.local
          </code>{" "}
          (<code>ADMIN</code>, <code>SALES</code>, <code>TECH</code> y <code>CUSTOMER</code>).
        </p>
      </details>
    </div>
  ) : (
    <div className="space-y-2.5 text-center">
      <p className="text-xs text-white/85">
        ¿No tienes una cuenta?{" "}
        <Link
          href="/registro"
          className="font-bold text-[#00E5FF] hover:underline underline-offset-4"
        >
          Regístrate
        </Link>
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-white/70 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3 h-3" />
        Volver a la tienda
      </Link>
    </div>
  );

  return (
    <AuthPortalShell
      mode={mode}
      title={isAdmin ? "Acceso de administrador" : "Bienvenido de nuevo"}
      subtitle={
        isAdmin ? undefined : (
          <>
            Inicia sesión en tu cuenta de{" "}
            <span className="font-bold text-[#00E5FF]">CLICKTECH</span>
          </>
        )
      }
      headerExtra={roleSwitcher}
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300/45 bg-rose-950/65 px-3.5 py-2.5 text-xs text-rose-100 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-white/95 mb-1.5"
          >
            {isAdmin ? "Usuario o correo electrónico" : "Correo electrónico"}
          </label>
          <div className="relative">
            {isAdmin ? (
              <User
                aria-hidden="true"
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            ) : (
              <Mail
                aria-hidden="true"
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            )}
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder={
                isAdmin ? "Ingresa tu usuario o correo" : "Ingresa tu correo electrónico"
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-pass"
            className="block text-xs font-semibold text-white/95 mb-1.5"
          >
            Contraseña
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="login-pass"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              className={`${inputClass} pr-10`}
            />
            <button
              type="button"
              data-sound="none"
              onClick={() => {
                playClick();
                setShowPassword((prev) => !prev);
              }}
              aria-label={showPassword ? "Ocultar clave" : "Mostrar clave"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {!isAdmin && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 text-white/90 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => {
                  playClick();
                  setRememberDraft(e.target.checked);
                }}
                className="w-3.5 h-3.5 rounded accent-[#00E5FF]"
              />
              <span>Recordarme</span>
            </label>
            <Link
              href="/recuperar"
              className="text-[#00E5FF] hover:underline underline-offset-4"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          data-sound="none"
          className="ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-[#00E5FF] via-[#2563EB] to-[#A855F7] hover:brightness-110 text-white shadow-[0_10px_30px_rgba(0,229,255,0.3)] transition-all cursor-pointer disabled:opacity-60 mt-1"
        >
          {submitting
            ? "Verificando..."
            : isAdmin
            ? "Ingresar al panel"
            : "Ingresar"}
        </button>
      </form>
    </AuthPortalShell>
  );
}
