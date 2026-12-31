"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../lib/supabase";

type Mode = "login" | "signup";

export default function AuthPage() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [agree, setAgree] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";
  const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!isLogin && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!emailOk(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (!isLogin && !agree) {
      setError("Please accept the Terms of Service and Privacy Policy to sign up.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) {
          setError(err.message);
          return;
        }
        setInfo("Login successful! Redirecting to your dashboard...");
        setTimeout(() => router.push("/dashboard"), 800);
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
          },
        });
        if (err) {
          setError(err.message);
          return;
        }
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setError("This email is already registered. Please login instead.");
          return;
        }
        setInfo("Account created! Redirecting to your dashboard...");
        setTimeout(() => router.push("/dashboard"), 800);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = async (provider: "google" | "github") => {
    setError("");
    setInfo("");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (err) setError(err.message);
  };

  const handleForgot = async () => {
    setError("");
    setInfo("");
    if (!emailOk(email)) {
      setError("Please enter your email first, then click Forgot password.");
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setInfo(`A password reset link has been sent to ${email}.`);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05030f] px-6 py-12 text-white">
      <style>{`
        @keyframes aurora {
          0% { transform: translate(0,0) scale(1); }
          50% { transform: translate(40px,-30px) scale(1.1); }
          100% { transform: translate(0,0) scale(1); }
        }
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-aurora { animation: aurora 14s ease-in-out infinite; }
        .anim-fade-up { animation: fadeUp 0.6s ease-out both; }
      `}</style>

      <div className="pointer-events-none absolute -top-40 -left-40 h-[36rem] w-[36rem] rounded-full bg-purple-600/40 blur-[140px] anim-aurora" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[36rem] w-[36rem] rounded-full bg-cyan-500/30 blur-[140px] anim-aurora" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[24rem] w-[24rem] rounded-full bg-pink-500/20 blur-[120px] anim-aurora" />

      <div className="anim-fade-up relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2 text-xl font-extrabold">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-fuchsia-500/40">▶</span>
          <span>
            AI-Video<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Generate</span>
          </span>
        </Link>

        <div className="rounded-3xl border border-white/15 bg-[#0d0a1f]/90 p-8 shadow-2xl shadow-purple-900/40 backdrop-blur">
          <div className="mb-8 grid grid-cols-2 gap-2 rounded-full bg-black/50 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-full py-2.5 text-sm font-bold transition ${
                isLogin ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg" : "text-gray-300 hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`rounded-full py-2.5 text-sm font-bold transition ${
                !isLogin ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg" : "text-gray-300 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="mb-6 text-center">
            <h1 className="text-3xl font-extrabold">
              {isLogin ? (
                <span className="bg-gradient-to-r from-purple-300 to-fuchsia-300 bg-clip-text text-transparent">Welcome Back!</span>
              ) : (
                <span className="bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">Create Account</span>
              )}
            </h1>
            <p className="mt-2 text-sm font-medium text-gray-300">
              {isLogin ? "Login to continue creating videos" : "Sign up and make your first AI video"}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-400/50 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200">
              {error}
            </div>
          )}
          {info && (
            <div className="mb-4 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200">
              {info}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {!isLogin && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-cyan-200">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-purple-200">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-pink-200">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 pr-16 text-white placeholder-gray-500 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-cyan-300 hover:text-cyan-200"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {isLogin ? (
              <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-gray-200">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 accent-purple-500"
                  />
                  Remember me
                </label>
                <button type="button" onClick={handleForgot} className="font-semibold text-fuchsia-300 hover:text-fuchsia-200">
                  Forgot password?
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-200">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-cyan-500"
                />
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full rounded-xl py-3.5 font-extrabold text-white shadow-xl transition hover:scale-[1.02] disabled:cursor-wait disabled:opacity-70 ${
                isLogin
                  ? "bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 shadow-fuchsia-600/40"
                  : "bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 shadow-blue-600/40"
              }`}
            >
              {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/20" />
            <span className="text-xs font-bold uppercase tracking-widest text-gray-300">or continue with</span>
            <span className="h-px flex-1 bg-white/20" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSocial("google")}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-400/50 bg-red-500/10 py-3 text-sm font-bold text-red-200 transition hover:bg-red-500/20"
            >
              <span>G</span> Google
            </button>
            <button
              type="button"
              onClick={() => handleSocial("github")}
              className="flex items-center justify-center gap-2 rounded-xl border border-violet-400/50 bg-violet-500/10 py-3 text-sm font-bold text-violet-200 transition hover:bg-violet-500/20"
            >
              <span>⌥</span> GitHub
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-gray-300">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "signup" : "login")}
              className={`font-bold ${isLogin ? "text-cyan-300 hover:text-cyan-200" : "text-fuchsia-300 hover:text-fuchsia-200"}`}
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="font-semibold text-purple-300 hover:text-purple-200">← Back to Home</Link>
        </p>
      </div>
    </main>
  );
}