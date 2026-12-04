"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi.me().then((user) => {
      if (active && user.role === "admin") router.replace("/admin");
    }).catch(() => undefined);
    return () => { active = false; };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminApi.login(email, password);
      router.replace("/admin");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
      setBusy(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10 text-white">
    <div className="w-full max-w-md">
      <Link href="/" className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-neutral-400 transition hover:text-white">
        <ArrowLeft size={15}/> Back to store
      </Link>
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8">
        <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-950/60 text-[var(--brand)]">
          <LockKeyhole size={22}/>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-[var(--brand)]">NYAMA KU KWANI / ADMIN</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight">Administrator sign in</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-400">Sign in with the administrator account configured for this store.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-neutral-300">Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[#0c0c0c] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand)]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-neutral-300">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[#0c0c0c] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand)]"
            />
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-900/70 bg-red-950/40 px-3 py-2.5 text-xs text-red-200">{error}</p>}
          <button type="submit" disabled={busy} className="brand-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-60">
            {busy && <LoaderCircle size={16} className="animate-spin"/>}
            {busy ? "Signing in…" : "Sign in securely"}
          </button>
        </form>
        <p className="mt-5 text-center text-[11px] leading-5 text-neutral-500">Only an active administrator account can access store management.</p>
      </section>
    </div>
  </main>;
}
