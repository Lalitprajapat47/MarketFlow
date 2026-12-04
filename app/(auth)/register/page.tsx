"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  Check,
} from "lucide-react";

function getPasswordStrength(pw: string) {
  if (!pw) return { score: 0, label: "", color: "bg-border" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-coral" };
  if (score === 2) return { score: 2, label: "Good", color: "bg-amber-500" };
  return { score: 3, label: "Strong", color: "bg-teal" };
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);
  const meetsMinLength = password.length >= 8;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
        Create your workspace
      </h1>
      <p className="mt-2 text-sm text-muted">
        Start generating and auto-publishing campaigns in under a minute.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-navy"
          >
            Full name
          </label>
          <div className="group relative">
            <User
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-light transition group-focus-within:text-coral"
            />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-xl border border-border bg-surface-subtle py-3 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10"
              placeholder="Lalit Prajapat"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-email"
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
              id="register-email"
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
            htmlFor="register-password"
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
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-xl border border-border bg-surface-subtle py-3 pl-10 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10"
              placeholder="At least 8 characters"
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

          {/* Live Password Strength Indicator */}
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="flex flex-1 gap-1.5">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                    strength.score >= step ? strength.color : "bg-border"
                  }`}
                />
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
              {password ? (
                <>
                  {meetsMinLength && (
                    <Check size={11} className="text-teal" strokeWidth={3} />
                  )}
                  <span>{strength.label}</span>
                </>
              ) : (
                <span className="text-muted-light">Min 8 chars</span>
              )}
            </span>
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
          className="bg-flame-mesh mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(242,84,45,0.3)] transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Creating workspace…
            </>
          ) : (
            <>
              Create Studio Account
              <ArrowRight size={15} />
            </>
          )}
        </button>

        <p className="pt-1 text-center text-xs text-muted">
          Already have a workspace?{" "}
          <Link
            href="/login"
            className="font-semibold text-navy transition hover:text-coral"
          >
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}