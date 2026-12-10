"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SiteHeader } from "@/components/SiteHeader";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result
          ? String(result.error)
          : "No se pudo iniciar sesión.";
        throw new Error(message);
      }
      if (!result || typeof result !== "object" || !("token" in result) || typeof result.token !== "string") {
        throw new Error("La respuesta de autenticación no contiene una sesión válida.");
      }

      window.localStorage.setItem("zenti-admin-token", result.token);
      router.replace("/admin");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Error inesperado al iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-wrap">
        <form className="panel auth-panel" onSubmit={login}>
          <Link className="brand-lockup auth-brand" href="/"><span className="brand-mark">Z</span><span>ZENTI<small>ADMINISTRACIÓN</small></span></Link>
          <h1>Acceso administrativo</h1>
          <p className="panel-intro">Inicia sesión con las credenciales configuradas en el backend.</p>
          <div className="form-grid">
            <div className="field field-wide">
              <label htmlFor="email">Correo</label>
              <input id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="field field-wide">
              <label htmlFor="password">Contraseña</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
          </div>
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          <button className="button button-primary checkout-submit" type="submit" disabled={submitting}>
            {submitting ? "Validando..." : "Iniciar sesión"}
          </button>
        </form>
      </main>
    </>
  );
}
