"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFarmaciaStore } from "@/lib/store";
import Alert from "@/components/Alert";

export default function RegistroPage() {
  const [form, setForm] = useState({ nombre: "", correo: "", direccion: "", telefono: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const registrar = useFarmaciaStore((s) => s.registrarUsuario);
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.correo || !form.password) {
      setError("Completa al menos nombre, correo y contraseña.");
      return;
    }
    registrar({ nombre: form.nombre, correo: form.correo, direccion: form.direccion, telefono: form.telefono, rol: "cliente" });
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-bold text-center">Registro de Cliente</h1>
      <form onSubmit={onSubmit} className="card space-y-3">
        {error && <Alert kind="error">{error}</Alert>}
        <div>
          <label className="label">Nombre completo</label>
          <input className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        </div>
        <div>
          <label className="label">Correo electrónico</label>
          <input className="input" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
        </div>
        <div>
          <label className="label">Dirección</label>
          <input className="input" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input className="input" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
        </div>
        <div>
          <label className="label">Contraseña</label>
          <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn btn-primary w-full" type="submit">Registrarse</button>
      </form>
    </div>
  );
}
