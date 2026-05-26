"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPost("/auth/login", { email, password });
    if (res.token) {
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.role);
      router.push(res.role === "admin" ? "/admin/fleet" : "/driver/checklists");
    }
  };

  return (
    <div className="min-h-screen bg-base flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="text-accent font-bold text-xl block mb-8 text-center">
          FleetFlow
        </Link>
        <h1 className="text-2xl font-bold mb-6 text-center">Iniciar sesión</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-card border border-border text-text placeholder-text-dim"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-card border border-border text-text placeholder-text-dim"
            required
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-accent text-zinc-950 font-semibold hover:bg-accent-hover transition-all active:scale-[0.97]"
          >
            Ingresar
          </button>
        </form>
        <p className="text-sm text-dim text-center mt-6">
          ¿No tienes cuenta?{" "}
          <Link href="/register" className="text-accent hover:underline">
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}
