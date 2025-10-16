"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";
import Alert from "@/components/Alert";

export default function LoginPage() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const login = useFarmaciaStore((s) => s.login);
  const router = useRouter();
  const qp = useSearchParams();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo || !password) {
      setErr("Completa correo y contraseña.");
      return;
    }
    const isAdmin =
      (correo === "admin" && password === "1234") ||
      (correo === "admin@farmacia.com" && password === "1234");

    if (isAdmin) {
      login("admin@farmacia.com", "admin");
      router.replace("/dashboard");
      return;
    }
    login(correo, "cliente");
    router.replace(qp.get("next") ?? "/");
  };

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-bold text-center">Inicio de Sesión</h1>
      <form onSubmit={onSubmit} className="card space-y-3">
        {err && <Alert kind="error">{err}</Alert>}
        <div>
          <label className="label">Usuario o Correo</label>
          <input className="input" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <div>
          <label className="label">Contraseña</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary w-full" type="submit">Ingresar</button>
      </form>
      <p className="text-center text-xs text-slate-500">Demo admin: admin / 1234</p>
    </div>
  );
}
