
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/lib/api";
import {
  Compass,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Plane,
  ShieldCheck,
  Globe2,
  Sparkles,
  Check,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
export default function LoginPage() {
  const router = useRouter();
const { setUser } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


const handleLogin = async (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();
  setError("");

  if (!identifier.trim() || !password) {
    setError("Please enter your email/username and password.");
    return;
  }

  setLoading(true);

  try {
    const auth = await login(identifier.trim(), password);

    setUser(auth.user);

    router.replace("/bookings");
    // router.refresh();
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Unable to sign in. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F1F5F9] p-4 sm:p-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-amber-100/40 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-[1100px] overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_25px_80px_-25px_rgba(20,43,74,0.2)] lg:min-h-[680px] lg:grid-cols-2">

        {/* Left Branding Panel */}
        <section className="relative hidden overflow-hidden bg-[#142B4A] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-32 -top-24 h-[430px] w-[430px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-20 -top-12 h-[320px] w-[320px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-2xl" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6AD60] text-[#142B4A] shadow-lg">
              <Compass size={27} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-wide">
                Nile Crocodile
              </h1>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[0.32em] text-blue-200">
                TRAVEL MANAGEMENT
              </p>
            </div>
          </div>

          {/* Main message */}
          <div className="relative z-10 my-12 max-w-md">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-blue-100 backdrop-blur-sm">
              <Sparkles size={14} className="text-[#D6AD60]" />
              Your journey starts here
            </div>

            <h2 className="text-4xl font-bold leading-[1.2] xl:text-[46px]">
              Manage every journey,
              <span className="mt-2 block text-[#D6AD60]">
                with confidence.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100/75">
              Your central workspace for bookings, customers, suppliers and
              unforgettable travel experiences.
            </p>

            {/* Decorative travel illustration */}
            <div className="relative mt-12 flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
              <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-white/20" />

              <div className="absolute left-8 top-7 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#D6AD60]">
                <Globe2 size={21} />
              </div>

              <div className="absolute bottom-7 right-8 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#D6AD60]">
                <Compass size={21} />
              </div>

              <div className="relative z-10 flex h-14 w-14 rotate-[-12deg] items-center justify-center rounded-2xl bg-[#D6AD60] text-[#142B4A] shadow-xl">
                <Plane size={28} />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-blue-100/50">
            <span>© Blue Horizon Travel Management</span>
            <span>Version 1.0.0</span>
          </div>
        </section>

        {/* Right Login Panel */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-12 xl:px-16">
          {/* Mobile branding */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6AD60] text-[#142B4A]">
              <Compass size={24} />
            </div>
            <div>
              <h1 className="font-extrabold tracking-wide text-[#142B4A]">
                BLUE HORIZON
              </h1>
              <p className="text-[9px] font-semibold tracking-[0.28em] text-slate-400">
                TRAVEL MANAGEMENT
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <LockKeyhole size={23} />
            </div>

            <p className="text-sm font-semibold text-[#2563EB]">
              Welcome back
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B4A] sm:text-[34px]">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Enter your credentials to access your travel management
              workspace.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email / Username */}
            <div>
              <label
                htmlFor="identifier"
                className="mb-2 block text-sm font-semibold text-[#142B4A]"
              >
                Email or Username
              </label>

              <div className="group relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-600"
                />

                <input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or username"
                  className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm text-[#142B4A] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#142B4A]"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#2563EB] transition hover:text-blue-800 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="group relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-600"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-12 text-sm text-[#142B4A] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#142B4A]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Authentication is handled automatically by the frontend. */}
            <div className="flex justify-end pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck size={15} />
                Secure access
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Bottom note */}
          <div className="mt-9 border-t border-slate-100 pt-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#B8893E]">
                <Check size={17} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#142B4A]">
                  Your workspace, all in one place
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Access your bookings, suppliers and travel operations
                  through Blue Horizon.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-400 lg:hidden">
            © Blue Horizon Travel Management. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}
