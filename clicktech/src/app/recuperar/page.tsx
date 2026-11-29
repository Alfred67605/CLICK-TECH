"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, Mail, ShieldAlert } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { AuthPortalShell } from "@/components/auth/AuthPortalShell";

export default function RecuperarPage() {
  const router = useRouter();
  const { notify } = useStore();
  const { playTransition, playSuccess, playError } = useUISound();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        playError();
        notify(data.error ?? "Error solicitando código.", "error");
        return;
      }
      if (data.devPreviewCode) setDevPreviewCode(data.devPreviewCode);
      playTransition();
      notify(data.message, "info");
      setStep(2);
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        playError();
        notify(data.error ?? "Código inválido.", "error");
        return;
      }
      playSuccess();
      notify(data.message, "success");
      router.push("/login");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/45 bg-slate-950/35 text-white placeholder:text-slate-300/75 text-sm focus:outline-none focus:border-[#00E5FF] focus:ring-2 focus:ring-[#00E5FF]/30 transition-all";

  return (
    <AuthPortalShell
      mode="client"
      title="Recuperar acceso"
      subtitle="En entorno local sin servidor SMTP configurado, se utiliza el adaptador de desarrollo documentado."
      footer={
        <div className="space-y-2 text-center">
          <p className="text-xs text-white/85">
            ¿Recordaste tu clave?{" "}
            <Link
              href="/login"
              className="font-bold text-[#00E5FF] hover:underline underline-offset-4"
            >
              Volver al inicio de sesión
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
      }
    >
      {step === 1 ? (
        <form onSubmit={requestCode} className="space-y-4">
          <div>
            <label htmlFor="rec-email" className="block text-xs font-semibold text-white/95 mb-1.5">
              Correo electrónico registrado
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="rec-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ingresa tu correo electrónico"
                className={inputClass}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            data-sound="none"
            className="ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-[#00E5FF] via-[#2563EB] to-[#A855F7] hover:brightness-110 text-white shadow-[0_10px_30px_rgba(0,229,255,0.3)] transition-all cursor-pointer disabled:opacity-60"
          >
            <KeyRound className="w-4 h-4" />
            {busy ? "Generando código..." : "Solicitar recuperación"}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="space-y-4">
          {devPreviewCode && (
            <div className="rounded-xl border border-amber-300/50 bg-amber-950/60 p-3 text-xs text-amber-100 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <div>
                <strong>Adaptador local de desarrollo (sin correo real enviado):</strong>{" "}
                código temporal{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/40 font-bold text-amber-200">
                  {devPreviewCode}
                </code>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="rec-code" className="block text-xs font-semibold text-white/95 mb-1.5">
              Código de verificación
            </label>
            <div className="relative">
              <KeyRound
                aria-hidden="true"
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="rec-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ingresa el código temporal"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="rec-new-pass" className="block text-xs font-semibold text-white/95 mb-1.5">
              Nueva contraseña (mínimo 8 caracteres)
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="rec-new-pass"
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            data-sound="none"
            className="ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-[#00E5FF] via-[#2563EB] to-[#A855F7] hover:brightness-110 text-white shadow-[0_10px_30px_rgba(0,229,255,0.3)] transition-all cursor-pointer disabled:opacity-60"
          >
            <KeyRound className="w-4 h-4" />
            {busy ? "Actualizando..." : "Guardar nueva contraseña"}
          </button>
        </form>
      )}
    </AuthPortalShell>
  );
}
