"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

function getSafeRedirect(from: string | null) {
  if (!from || !from.startsWith("/") || from.startsWith("//")) {
    return "/dashboard";
  }
  return from;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }

      const target = getSafeRedirect(searchParams.get("from"));
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
        Welcome back
      </h1>
      <p className="mt-2 text-sm text-muted">
        Enter your credentials to open your campaign workspace.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-navy"
          >
            Email address
          </label>
          <div className="group relative">
            <Mail
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-light transition group-focus-within:text-coral"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-xl border border-border bg-surface-subtle py-3 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10"
              placeholder="you@company.com"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-navy"
          >
            Password
          </label>
          <div className="group relative">
            <Lock
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-light transition group-focus-within:text-coral"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-xl border border-border bg-surface-subtle py-3 pl-10 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-light transition hover:text-navy"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-coral/25 bg-coral-soft px-3.5 py-3 text-xs font-medium text-coral"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-dark py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(14,15,18,0.14)] transition hover:bg-coral active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Continue to Studio
              <ArrowRight size={15} />
            </>
          )}
        </button>

        <p className="pt-1 text-center text-xs text-muted">
          New to MarketFlow AI?{" "}
          <Link
            href="/register"
            className="font-semibold text-navy transition hover:text-coral"
          >
            Create workspace
          </Link>
        </p>
      </form>
    </div>
  );
}

function LoginFormSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-44 rounded-lg bg-navy/10" />
      <div className="h-4 w-64 rounded bg-surface-subtle" />
      <div className="mt-6 space-y-4">
        <div className="h-12 w-full rounded-xl bg-surface-subtle" />
        <div className="h-12 w-full rounded-xl bg-surface-subtle" />
        <div className="h-12 w-full rounded-full bg-navy/15" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}