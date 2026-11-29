"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import {
  AuthPortalShell,
  useAuthSurface,
  type AuthPortalMode,
} from "./AuthPortalShell";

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

interface LoginFormContentProps {
  mode: AuthPortalMode;
  email: string;
  setEmailDraft: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  rememberEmail: boolean;
  setRememberDraft: (val: boolean) => void;
  errorMsg: string | null;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

function LoginFormContent({
  mode,
  email,
  setEmailDraft,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  rememberEmail,
  setRememberDraft,
  errorMsg,
  submitting,
  onSubmit,
}: LoginFormContentProps) {
  const { surface } = useAuthSurface();
  const { playClick } = useUISound();
  const isLight = surface === "light";
  const isAdmin = mode === "admin";

  const inputClass = isLight
    ? "w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200/95 bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:border-[#0052CC] focus:ring-2 focus:ring-sky-400/30 transition-all"
    : isAdmin
    ? "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/18 bg-white/[0.08] text-white placeholder:text-slate-300/60 text-sm focus:outline-none focus:border-cyan-400/75 focus:bg-white/[0.12] transition-colors"
    : "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/40 bg-white/95 text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300/80 transition-all";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
            isLight
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-rose-300/40 bg-rose-950/60 text-rose-100"
          }`}
        >
          <AlertCircle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isLight ? "text-rose-600" : "text-rose-300"
            }`}
          />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className={`block text-xs font-semibold mb-1.5 ${
            isLight ? "text-slate-700" : "text-white/90"
          }`}
        >
          Correo electrónico
        </label>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
              !isLight && isAdmin ? "text-cyan-300/80" : "text-slate-400"
            }`}
          />
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmailDraft(e.target.value)}
            placeholder={isAdmin ? "admin@clicktech.demo.bo" : "tucorreo@gmail.com"}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="login-pass"
          className={`block text-xs font-semibold mb-1.5 ${
            isLight ? "text-slate-700" : "text-white/90"
          }`}
        >
          Contraseña
        </label>
        <div className="relative">
          <Lock
            aria-hidden="true"
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
              !isLight && isAdmin ? "text-cyan-300/80" : "text-slate-400"
            }`}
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
            className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors cursor-pointer ${
              !isLight && isAdmin
                ? "text-white/70 hover:text-white hover:bg-white/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <label
          className={`inline-flex items-center gap-2 cursor-pointer select-none ${
            isLight ? "text-slate-600" : "text-white/85"
          }`}
        >
          <input
            type="checkbox"
            checked={rememberEmail}
            onChange={(e) => {
              playClick();
              setRememberDraft(e.target.checked);
            }}
            className="w-3.5 h-3.5 rounded accent-[#0052CC]"
          />
          <span>Recordar correo</span>
        </label>
        <Link
          href="/recuperar"
          className={`underline underline-offset-4 ${
            isLight
              ? "text-[#0052CC] hover:text-[#003D99] decoration-sky-400/60"
              : "text-white/90 hover:text-white decoration-white/45"
          }`}
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <button
        type="submit"
        disabled={submitting}
        data-sound="none"
        className={`ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
          isLight
            ? isAdmin
              ? "bg-gradient-to-r from-[#4F46E5] via-[#6D28D9] to-[#0891B2] hover:brightness-105 text-white shadow-[0_12px_28px_rgba(79,70,229,0.3)]"
              : "bg-gradient-to-r from-[#0046B8] via-[#0062E3] to-[#0094FF] hover:brightness-105 text-white shadow-[0_12px_28px_rgba(0,82,204,0.3)]"
            : isAdmin
            ? "bg-gradient-to-r from-[#6D28D9] via-[#4F46E5] to-[#06B6D4] hover:brightness-110 text-white shadow-[0_12px_30px_rgba(79,70,229,0.45)]"
            : "bg-[#051B47] hover:bg-[#082969] text-white border border-white/15 shadow-[0_12px_28px_rgba(2,14,44,0.45)]"
        }`}
      >
        <LogIn className="w-4 h-4" />
        {submitting
          ? "Verificando..."
          : isAdmin
          ? "Ingresar al Panel"
          : "Ingresar"}
      </button>
    </form>
  );
}

function LoginFooter({ mode }: { mode: AuthPortalMode }) {
  const { surface } = useAuthSurface();
  const isLight = surface === "light";
  const isAdmin = mode === "admin";

  if (isAdmin) {
    return (
      <div className="space-y-3 text-center">
        <div
          className={`flex items-center gap-2 text-[11px] uppercase tracking-wider ${
            isLight ? "text-slate-500" : "text-white/60"
          }`}
        >
          <span className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/15"}`} />
          <span>Roles operativos autorizados</span>
          <span className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/15"}`} />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { role: "ADMIN", label: "Dirección" },
            { role: "SALES", label: "Ventas" },
            { role: "TECH", label: "Taller" },
          ].map((item) => (
            <div
              key={item.role}
              className={`rounded-xl border px-2 py-2 text-center ${
                isLight
                  ? "border-indigo-100 bg-indigo-50/75"
                  : "border-white/15 bg-white/[0.06]"
              }`}
            >
              <p
                className={`text-[11px] font-bold ${
                  isLight ? "text-indigo-700" : "text-cyan-300"
                }`}
              >
                {item.role}
              </p>
              <p className={`text-[10px] ${isLight ? "text-slate-600" : "text-white/70"}`}>
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <details
          className={`rounded-xl border px-3 py-2 text-left text-[11px] ${
            isLight
              ? "border-slate-200 bg-slate-50/90 text-slate-600"
              : "border-white/15 bg-white/[0.05] text-white/75"
          }`}
        >
          <summary
            className={`cursor-pointer font-semibold select-none ${
              isLight ? "text-slate-800" : "text-white/90"
            }`}
          >
            Cuentas locales de demostración
          </summary>
          <p className="mt-1.5 leading-relaxed">
            Por seguridad, las contraseñas locales no se incrustan en el código. Consulta las credenciales generadas por el seed en{" "}
            <code
              className={`px-1 py-0.5 rounded ${
                isLight ? "bg-slate-200 text-indigo-800" : "bg-black/35 text-cyan-200"
              }`}
            >
              .dev-credentials.local
            </code>{" "}
            (<code>ADMIN</code>, <code>SALES</code>, <code>TECH</code> y <code>CUSTOMER</code>).
          </p>
        </details>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 text-center">
      <div
        className={`flex items-center gap-2 text-[11px] ${
          isLight ? "text-slate-500" : "text-white/75"
        }`}
      >
        <span className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/20"}`} />
        <span>o accede rápido a</span>
        <span className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/20"}`} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Link
          href="/seguimiento"
          className={`h-10 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-transform hover:-translate-y-0.5 ${
            isLight
              ? "bg-white border border-slate-200 text-slate-800 hover:bg-sky-50"
              : "bg-white/95 hover:bg-white text-slate-900"
          }`}
        >
          <PackageSearch className="w-3.5 h-3.5 text-[#0052CC] shrink-0" />
          <span className="truncate">Pedidos</span>
        </Link>
        <Link
          href="/catalogo"
          className={`h-10 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-transform hover:-translate-y-0.5 ${
            isLight
              ? "bg-white border border-slate-200 text-slate-800 hover:bg-sky-50"
              : "bg-white/95 hover:bg-white text-slate-900"
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 text-[#0052CC] shrink-0" />
          <span className="truncate">Catálogo</span>
        </Link>
        <a
          href="https://wa.me/59167605477?text=Hola%20ClickTech%2C%20necesito%20ayuda%20con%20mi%20cuenta."
          target="_blank"
          rel="noopener noreferrer"
          className={`h-10 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-transform hover:-translate-y-0.5 ${
            isLight
              ? "bg-white border border-slate-200 text-slate-800 hover:bg-emerald-50"
              : "bg-white/95 hover:bg-white text-slate-900"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">WhatsApp</span>
        </a>
      </div>

      <p className={`text-xs pt-0.5 ${isLight ? "text-slate-600" : "text-white/85"}`}>
        ¿Aún no tienes cuenta?{" "}
        <Link
          href="/registro"
          className={`font-bold underline underline-offset-4 ${
            isLight
              ? "text-[#0052CC] decoration-[#0052CC]/50 hover:decoration-[#0052CC]"
              : "text-white decoration-white/60 hover:decoration-white"
          }`}
        >
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}

function RoleSwitcher({
  mode,
  onSwitch,
  surface,
}: {
  mode: AuthPortalMode;
  onSwitch: (m: AuthPortalMode) => void;
  surface: "light" | "dark";
}) {
  const isLight = surface === "light";
  const isAdmin = mode === "admin";

  return (
    <div
      role="tablist"
      aria-label="Tipo de acceso"
      className={`grid grid-cols-2 gap-1 p-1 rounded-2xl border ${
        isLight
          ? "bg-slate-100/95 border-slate-200/85"
          : isAdmin
          ? "bg-white/[0.06] border-white/15"
          : "bg-slate-950/25 border-white/20"
      }`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={!isAdmin}
        data-sound="none"
        onClick={() => onSwitch("client")}
        className={`h-9 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
          !isAdmin
            ? isLight
              ? "bg-[#051B47] text-white shadow-md"
              : "bg-white text-[#051B47] shadow-md"
            : isLight
            ? "text-slate-600 hover:text-slate-900"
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
        onClick={() => onSwitch("admin")}
        className={`h-9 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
          isAdmin
            ? "bg-gradient-to-r from-[#6D28D9] via-[#4F46E5] to-[#06B6D4] text-white shadow-md"
            : isLight
            ? "text-slate-600 hover:text-slate-900"
            : "text-white/80 hover:text-white"
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        Administrador
      </button>
    </div>
  );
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

  const [surface, setSurface] = useState<"light" | "dark">("light");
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

  function toggleSurface() {
    playClick();
    setSurface((prev) => (prev === "light" ? "dark" : "light"));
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

  return (
    <AuthPortalShell
      mode={mode}
      surface={surface}
      onToggleSurface={toggleSurface}
      badge={isAdmin ? "Panel Staff" : "Portal Clientes"}
      title={isAdmin ? "Acceso Administrativo" : "Iniciar Sesión"}
      subtitle={
        isAdmin
          ? "Ingresa con tu cuenta de administrador, ventas o taller técnico para gestionar operación e inventario."
          : "Accede a tus pedidos, PCs armadas, cotizaciones, garantías y seguimiento en Potosí."
      }
      headerExtra={
        <RoleSwitcher mode={mode} onSwitch={switchMode} surface={surface} />
      }
      footer={<LoginFooter mode={mode} />}
    >
      <LoginFormContent
        mode={mode}
        email={email}
        setEmailDraft={setEmailDraft}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        rememberEmail={rememberEmail}
        setRememberDraft={setRememberDraft}
        errorMsg={errorMsg}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </AuthPortalShell>
  );
}
