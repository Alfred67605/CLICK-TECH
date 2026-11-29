"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { AuthPortalShell } from "@/components/auth/AuthPortalShell";

export default function RegistroPage() {
  const router = useRouter();
  const { notify } = useStore();
  const { playClick, playSuccess, playError } = useUISound();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        playError();
        notify(data.error ?? "No se pudo crear la cuenta.", "error");
        return;
      }
      playSuccess();
      notify("Cuenta creada e iniciada correctamente.", "success");
      router.push("/cuenta");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/40 bg-white/95 text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300/80 transition-all";

  return (
    <AuthPortalShell
      mode="client"
      badge="Registro Gratis"
      title="Crear Cuenta"
      subtitle="Guarda tus PCs armadas, consulta pedidos, aprueba cotizaciones y gestiona tus garantías."
      footer={
        <p className="text-xs text-center text-white/85">
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/login"
            className="font-bold text-white underline underline-offset-4 decoration-white/60 hover:decoration-white"
          >
            Inicia sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="reg-name"
            className="block text-xs font-semibold text-white/90 mb-1"
          >
            Nombre completo
          </label>
          <div className="relative">
            <User
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Andrea Mamani"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold text-white/90 mb-1"
          >
            Correo electrónico
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@gmail.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="block text-xs font-semibold text-white/90 mb-1"
          >
            Teléfono / WhatsApp
          </label>
          <div className="relative">
            <Phone
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="reg-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+591 7xxxxxxx"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-pass"
            className="block text-xs font-semibold text-white/90 mb-1"
          >
            Contraseña (mínimo 8 caracteres)
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="reg-pass"
              type={showPassword ? "text" : "password"}
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-sound="none"
          className="ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-[#051B47] hover:bg-[#082969] text-white border border-white/15 shadow-[0_12px_28px_rgba(2,14,44,0.45)] transition-all cursor-pointer disabled:opacity-60 mt-1"
        >
          <UserPlus className="w-4 h-4" />
          {submitting ? "Registrando..." : "Registrarme"}
        </button>
      </form>
    </AuthPortalShell>
  );
}
