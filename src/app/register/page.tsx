"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "", slug: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPost("/auth/register", form);
    if (res.token) {
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", "admin");
      router.push("/admin/fleet");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="text-emerald-400 font-bold text-xl block mb-8 text-center">
          FleetFlow
        </Link>
        <h1 className="text-2xl font-bold mb-6 text-center">Crear cuenta</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(["name", "email", "password", "company", "slug"] as const).map((field) => (
            <input
              key={field}
              type={field === "password" ? "password" : "text"}
              placeholder={field === "slug" ? "Subdominio (tumiempresa)" : field.charAt(0).toUpperCase() + field.slice(1)}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500"
              required
            />
          ))}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 transition-all active:scale-[0.97]"
          >
            Crear cuenta
          </button>
        </form>
        <p className="text-sm text-zinc-500 text-center mt-6">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-emerald-400 hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
