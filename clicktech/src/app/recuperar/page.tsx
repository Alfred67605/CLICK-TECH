"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail, ShieldAlert } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { AuthPortalShell, useAuthSurface } from "@/components/auth/AuthPortalShell";

function RecuperarForm({
  step,
  email,
  setEmail,
  code,
  setCode,
  newPassword,
  setNewPassword,
  devPreviewCode,
  busy,
  onRequestCode,
  onResetPassword,
}: {
  step: 1 | 2;
  email: string;
  setEmail: (v: string) => void;
  code: string;
  setCode: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  devPreviewCode: string | null;
  busy: boolean;
  onRequestCode: (e: React.FormEvent) => Promise<void>;
  onResetPassword: (e: React.FormEvent) => Promise<void>;
}) {
  const { surface } = useAuthSurface();
  const isLight = surface === "light";

  const labelClass = `block text-xs font-semibold mb-1.5 ${
    isLight ? "text-slate-700" : "text-white/90"
  }`;

  const inputClass = isLight
    ? "w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200/95 bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:border-[#0052CC] focus:ring-2 focus:ring-sky-400/30 transition-all"
    : "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/40 bg-white/95 text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300/80 transition-all";

  const btnClass = `ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
    isLight
      ? "bg-gradient-to-r from-[#0046B8] via-[#0062E3] to-[#0094FF] hover:brightness-105 text-white shadow-[0_12px_28px_rgba(0,82,204,0.3)]"
      : "bg-[#051B47] hover:bg-[#082969] text-white border border-white/15 shadow-[0_12px_28px_rgba(2,14,44,0.45)]"
  }`;

  if (step === 1) {
    return (
      <form onSubmit={onRequestCode} className="space-y-4">
        <div>
          <label htmlFor="rec-email" className={labelClass}>
            Correo electrónico registrado
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="rec-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@gmail.com"
              className={inputClass}
            />
          </div>
        </div>
        <button type="submit" disabled={busy} data-sound="none" className={btnClass}>
          <KeyRound className="w-4 h-4" />
          {busy ? "Generando código..." : "Solicitar recuperación"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={onResetPassword} className="space-y-4">
      {devPreviewCode && (
        <div
          className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
            isLight
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-amber-300/50 bg-amber-950/60 text-amber-100"
          }`}
        >
          <ShieldAlert
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isLight ? "text-amber-600" : "text-amber-300"
            }`}
          />
          <div>
            <strong>Adaptador local de desarrollo (sin correo real enviado):</strong>{" "}
            código temporal{" "}
            <code
              className={`px-1.5 py-0.5 rounded font-bold ${
                isLight ? "bg-amber-200/80 text-amber-950" : "bg-black/40 text-amber-200"
              }`}
            >
              {devPreviewCode}
            </code>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="rec-code" className={labelClass}>
          Código de verificación
        </label>
        <div className="relative">
          <KeyRound
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
        <label htmlFor="rec-new-pass" className={labelClass}>
          Nueva contraseña (mínimo 8 caracteres)
        </label>
        <div className="relative">
          <Lock
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

      <button type="submit" disabled={busy} data-sound="none" className={btnClass}>
        <KeyRound className="w-4 h-4" />
        {busy ? "Actualizando..." : "Guardar nueva contraseña"}
      </button>
    </form>
  );
}

function RecuperarFooter() {
  const { surface } = useAuthSurface();
  const isLight = surface === "light";

  return (
    <p className={`text-xs text-center ${isLight ? "text-slate-600" : "text-white/85"}`}>
      ¿Recordaste tu clave?{" "}
      <Link
        href="/login"
        className={`font-bold underline underline-offset-4 ${
          isLight
            ? "text-[#0052CC] decoration-[#0052CC]/50 hover:decoration-[#0052CC]"
            : "text-white decoration-white/60 hover:decoration-white"
        }`}
      >
        Volver al inicio de sesión
      </Link>
    </p>
  );
}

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

  return (
    <AuthPortalShell
      mode="client"
      badge="Recuperación"
      title="Recuperar Acceso"
      subtitle="En entorno local sin servidor SMTP configurado, se utiliza el adaptador de desarrollo documentado."
      footer={<RecuperarFooter />}
    >
      <RecuperarForm
        step={step}
        email={email}
        setEmail={setEmail}
        code={code}
        setCode={setCode}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        devPreviewCode={devPreviewCode}
        busy={busy}
        onRequestCode={requestCode}
        onResetPassword={resetPassword}
      />
    </AuthPortalShell>
  );
}
