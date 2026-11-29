"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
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
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/45 bg-slate-950/35 text-white placeholder:text-slate-300/75 text-sm focus:outline-none focus:border-[#00E5FF] focus:ring-2 focus:ring-[#00E5FF]/30 transition-all";

  return (
    <AuthPortalShell
      mode="client"
      title="Crear cuenta"
      subtitle={
        <>
          Regístrate gratis en{" "}
          <span className="font-bold text-[#00E5FF]">CLICKTECH</span> para guardar tus PCs y pedidos.
        </>
      }
      footer={
        <div className="space-y-2 text-center">
          <p className="text-xs text-white/85">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/login"
              className="font-bold text-[#00E5FF] hover:underline underline-offset-4"
            >
              Inicia sesión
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
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-white/95 mb-1">
            Nombre completo
          </label>
          <div className="relative">
            <User
              aria-hidden="true"
              className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
          <label htmlFor="reg-email" className="block text-xs font-semibold text-white/95 mb-1">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu correo electrónico"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-phone" className="block text-xs font-semibold text-white/95 mb-1">
            Teléfono / WhatsApp
          </label>
          <div className="relative">
            <Phone
              aria-hidden="true"
              className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
          <label htmlFor="reg-pass" className="block text-xs font-semibold text-white/95 mb-1">
            Contraseña (mínimo 8 caracteres)
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-sound="none"
          className="ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-[#00E5FF] via-[#2563EB] to-[#A855F7] hover:brightness-110 text-white shadow-[0_10px_30px_rgba(0,229,255,0.3)] transition-all cursor-pointer disabled:opacity-60 mt-1"
        >
          <UserPlus className="w-4 h-4" />
          {submitting ? "Registrando..." : "Registrarme"}
        </button>
      </form>
    </AuthPortalShell>
  );
}
