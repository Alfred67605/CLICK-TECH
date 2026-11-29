"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useUISound } from "@/hooks/useUISound";
import { AuthPortalShell, useAuthSurface } from "@/components/auth/AuthPortalShell";

function RegistroForm({
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  submitting,
  onSubmit,
}: {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}) {
  const { surface } = useAuthSurface();
  const { playClick } = useUISound();
  const isLight = surface === "light";

  const labelClass = `block text-xs font-semibold mb-1 ${
    isLight ? "text-slate-700" : "text-white/90"
  }`;

  const inputClass = isLight
    ? "w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200/95 bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:border-[#0052CC] focus:ring-2 focus:ring-sky-400/30 transition-all"
    : "w-full h-11 pl-10 pr-3.5 rounded-xl border border-white/40 bg-white/95 text-slate-900 placeholder:text-slate-400 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300/80 transition-all";

  return (
    <form onSubmit={onSubmit} className="space-y-3.5">
      <div>
        <label htmlFor="reg-name" className={labelClass}>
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
        <label htmlFor="reg-email" className={labelClass}>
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
        <label htmlFor="reg-phone" className={labelClass}>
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
        <label htmlFor="reg-pass" className={labelClass}>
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
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        data-sound="none"
        className={`ct-btn w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 mt-1 ${
          isLight
            ? "bg-gradient-to-r from-[#0046B8] via-[#0062E3] to-[#0094FF] hover:brightness-105 text-white shadow-[0_12px_28px_rgba(0,82,204,0.3)]"
            : "bg-[#051B47] hover:bg-[#082969] text-white border border-white/15 shadow-[0_12px_28px_rgba(2,14,44,0.45)]"
        }`}
      >
        <UserPlus className="w-4 h-4" />
        {submitting ? "Registrando..." : "Registrarme"}
      </button>
    </form>
  );
}

function RegistroFooter() {
  const { surface } = useAuthSurface();
  const isLight = surface === "light";

  return (
    <p className={`text-xs text-center ${isLight ? "text-slate-600" : "text-white/85"}`}>
      ¿Ya tienes cuenta?{" "}
      <Link
        href="/login"
        className={`font-bold underline underline-offset-4 ${
          isLight
            ? "text-[#0052CC] decoration-[#0052CC]/50 hover:decoration-[#0052CC]"
            : "text-white decoration-white/60 hover:decoration-white"
        }`}
      >
        Inicia sesión
      </Link>
    </p>
  );
}

export default function RegistroPage() {
  const router = useRouter();
  const { notify } = useStore();
  const { playSuccess, playError } = useUISound();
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

  return (
    <AuthPortalShell
      mode="client"
      badge="Registro Gratis"
      title="Crear Cuenta"
      subtitle="Guarda tus PCs armadas, consulta pedidos, aprueba cotizaciones y gestiona tus garantías."
      footer={<RegistroFooter />}
    >
      <RegistroForm
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        phone={phone}
        setPhone={setPhone}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </AuthPortalShell>
  );
}
