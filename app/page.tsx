"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const palette = [
  "text-amber-300",
  "text-pink-300",
  "text-cyan-300",
  "text-emerald-300",
  "text-violet-300",
  "text-sky-300",
  "text-lime-300",
  "text-rose-300",
  "text-yellow-300",
  "text-fuchsia-300",
];

const modes = [
  { no: "01", title: "Text to Video", desc: "Write a prompt and turn your idea into a video.", card: "from-amber-500 to-orange-600", icon: "📝", href: "/dashboard?mode=text" },
  { no: "02", title: "Image to Video", desc: "Upload an image and bring it to life with motion.", card: "from-cyan-500 to-blue-600", icon: "🖼️", href: "/dashboard?mode=image" },
  { no: "03", title: "Video to Video", desc: "Upload a video and change its style completely.", card: "from-pink-500 to-fuchsia-600", icon: "🎞️", href: "/dashboard?mode=video" },
];

const styles = [
  { name: "Cinematic", color: "from-amber-400 to-orange-500" },
  { name: "Anime", color: "from-pink-400 to-fuchsia-500" },
  { name: "Cyberpunk", color: "from-cyan-400 to-blue-500" },
  { name: "Realistic", color: "from-emerald-400 to-teal-500" },
  { name: "3D Render", color: "from-violet-400 to-purple-600" },
  { name: "Watercolor", color: "from-sky-400 to-indigo-500" },
  { name: "Pixel Art", color: "from-lime-400 to-green-500" },
  { name: "Noir", color: "from-slate-300 to-zinc-500" },
  { name: "Retro Synthwave", color: "from-rose-400 to-purple-500" },
  { name: "Documentary", color: "from-yellow-300 to-amber-500" },
];

const typeWords = ["Cinematic", "Anime", "Cyberpunk", "Realistic", "3D Render"];

const features = [
  { icon: "⚡", title: "Ultra Fast", desc: "Generate your video in seconds.", card: "from-yellow-500/30 to-orange-500/10 border-yellow-400/50", text: "text-yellow-300" },
  { icon: "💎", title: "HD Quality", desc: "Crisp, cinematic output every time.", card: "from-cyan-500/30 to-blue-500/10 border-cyan-400/50", text: "text-cyan-300" },
  { icon: "🎨", title: "Creative Control", desc: "Shape every scene with your prompts.", card: "from-pink-500/30 to-fuchsia-500/10 border-pink-400/50", text: "text-pink-300" },
  { icon: "🛡️", title: "Secure & Private", desc: "Your content stays protected.", card: "from-emerald-500/30 to-teal-500/10 border-emerald-400/50", text: "text-emerald-300" },
];

function AnimatedWords({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span
          key={i}
          className={`word-anim inline-block ${palette[(i + offset) % palette.length]}`}
          style={{ animationDelay: `${(i + offset) * 0.15}s` }}
        >
          {word}&nbsp;
        </span>
      ))}
    </>
  );
}

export default function Home() {
  const [wordIndex, setWordIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const current = typeWords[wordIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (!deleting && typed === current) {
      timer = setTimeout(() => setDeleting(true), 1500);
    } else if (deleting && typed === "") {
      timer = setTimeout(() => {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % typeWords.length);
      }, 300);
    } else {
      timer = setTimeout(() => {
        setTyped(deleting ? current.slice(0, typed.length - 1) : current.slice(0, typed.length + 1));
      }, deleting ? 50 : 110);
    }

    return () => clearTimeout(timer);
  }, [typed, deleting, wordIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDemo(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05030f] text-white">
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes wordFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes aurora { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(50px,-40px) scale(1.12); } 100% { transform: translate(0,0) scale(1); } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes fadeUp { 0% { opacity: 0; transform: translateY(24px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes blink { 0%,50% { opacity: 1; } 51%,100% { opacity: 0; } }
        .word-anim { animation: wordFloat 3s ease-in-out infinite; }
        .anim-aurora { animation: aurora 14s ease-in-out infinite; }
        .anim-marquee { animation: marquee 30s linear infinite; }
        .anim-fade-up { opacity: 0; animation: fadeUp 0.7s ease-out forwards; }
        .anim-blink { animation: blink 1s step-end infinite; }
        .lift { transition: transform 0.3s, box-shadow 0.3s; }
        .lift:hover { transform: translateY(-8px); box-shadow: 0 25px 50px -12px rgba(255,255,255,0.2); }
        .pill { transition: transform 0.3s; }
        .pill:hover { transform: translateY(-4px) scale(1.08); }
      `}</style>

      {/* Aurora glows */}
      <div className="anim-aurora pointer-events-none absolute -top-40 -left-40 h-[30rem] w-[30rem] rounded-full bg-purple-600/40 blur-[120px] md:h-[40rem] md:w-[40rem] md:blur-[140px]" />
      <div className="anim-aurora pointer-events-none absolute top-1/3 -right-40 h-[26rem] w-[26rem] rounded-full bg-cyan-500/30 blur-[120px] md:h-[36rem] md:w-[36rem] md:blur-[140px]" />
      <div className="anim-aurora pointer-events-none absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full bg-pink-500/25 blur-[120px] md:h-[30rem] md:w-[30rem] md:blur-[140px]" />

      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-12 md:py-5">
        <Link href="/" className="flex items-center gap-2 text-base font-extrabold tracking-tight md:text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-fuchsia-500/40 md:h-10 md:w-10">▶</span>
          <span>
            AI-Video<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Generate</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-8 text-sm font-semibold md:flex">
          <li><a href="#home" className="rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-1.5 text-white shadow-lg shadow-purple-600/30">Home</a></li>
          <li><a href="#tools" className="text-cyan-300 transition hover:text-cyan-200">Tools</a></li>
          <li><a href="#styles" className="text-pink-300 transition hover:text-pink-200">Styles</a></li>
          <li><a href="#about" className="text-emerald-300 transition hover:text-emerald-200">About</a></li>
          <li><a href="#contact" className="text-blue-300 transition hover:text-blue-200">Contact</a></li>
        </ul>

        <div className="flex items-center gap-2 md:gap-3">
          <Link href="/login" className="hidden rounded-full border border-cyan-400/60 px-5 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/10 sm:inline-block">Login</Link>
          <Link href="/login" className="rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 px-4 py-2 text-xs font-bold shadow-lg shadow-fuchsia-600/40 transition hover:scale-105 md:px-5 md:text-sm">Sign Up</Link>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-lg md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="relative z-20 mx-4 mb-4 rounded-2xl border border-white/15 bg-[#0d0a1f]/95 p-4 shadow-2xl md:hidden">
          <ul className="flex flex-col gap-2 text-sm font-semibold">
            <li><a href="#home" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-white hover:bg-white/10">Home</a></li>
            <li><a href="#tools" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-cyan-300 hover:bg-white/10">Tools</a></li>
            <li><a href="#styles" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-pink-300 hover:bg-white/10">Styles</a></li>
            <li><a href="#about" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-emerald-300 hover:bg-white/10">About</a></li>
            <li><a href="#contact" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-blue-300 hover:bg-white/10">Contact</a></li>
            <li><Link href="/login" onClick={closeMenu} className="block rounded-xl border border-cyan-400/60 px-3 py-2 text-center text-cyan-300">Login</Link></li>
          </ul>
        </div>
      )}

      {/* Hero */}
      <section id="home" className="relative z-10 mx-auto grid max-w-7xl scroll-mt-6 items-center gap-10 px-4 pb-16 pt-6 md:grid-cols-2 md:gap-12 md:px-12 md:pb-20 md:pt-16">
        <div className="text-center md:text-left">
          <span className="anim-fade-up inline-flex items-center gap-2 rounded-full border border-fuchsia-400/50 bg-fuchsia-500/15 px-4 py-1.5 text-xs font-semibold text-fuchsia-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            AI Video Generation Platform
          </span>

          <h1 className="anim-fade-up mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl md:text-7xl">
            <AnimatedWords text="Create Stunning" />
            <br />
            <AnimatedWords text="AI Videos" offset={2} />
          </h1>

          <p className="anim-fade-up mt-6 min-h-[2.5rem] text-lg font-semibold md:text-2xl" style={{ animationDelay: "0.2s" }}>
            <span className="text-white">In </span>
            <span className="bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-400 bg-clip-text font-extrabold text-transparent">{typed}</span>
            <span className="anim-blink ml-0.5 inline-block h-6 w-[3px] translate-y-1 bg-fuchsia-400" />
            <span className="text-white"> style, in seconds.</span>
          </p>

          <p className="anim-fade-up mx-auto mt-5 max-w-xl text-base font-medium text-gray-200 md:mx-0 md:text-lg" style={{ animationDelay: "0.3s" }}>
            Turn text, images and videos into stunning AI videos. Simple tools, powerful results.
          </p>

          <div className="anim-fade-up mt-8 flex flex-col items-center gap-4 sm:flex-row md:mt-10 md:justify-start md:gap-5" style={{ animationDelay: "0.4s" }}>
            <Link href="/dashboard" className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 px-8 py-4 font-bold shadow-2xl shadow-fuchsia-600/40 transition hover:scale-105">
              Start Creating
              <span className="transition group-hover:translate-x-1">→</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowDemo(true)}
              className="flex items-center gap-3 font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/60 bg-cyan-400/10 transition hover:bg-cyan-400/20">▶</span>
              Watch Demo
            </button>
          </div>
        </div>

        {/* Floating visual */}
        <div className="relative mx-auto h-[22rem] w-full max-w-md sm:h-[26rem] md:h-[28rem] md:max-w-lg">
          <div className="absolute inset-8 rounded-[2rem] bg-gradient-to-br from-purple-600 via-fuchsia-600 to-cyan-500 opacity-60 blur-2xl" />
          <div className="anim-fade-up absolute inset-x-6 top-1/2 flex h-48 -translate-y-1/2 flex-col items-center justify-center gap-3 rounded-3xl border border-white/20 bg-[#0d0a1f] shadow-2xl md:inset-x-10 md:h-60">
            <span className="text-6xl md:text-7xl">🎬</span>
            <span className="rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-1 text-xs font-bold text-white">Rendering...</span>
          </div>
          <div className="absolute -left-1 top-0 rounded-2xl border border-amber-400/60 bg-[#1a1205] px-4 py-3 text-sm shadow-xl md:-left-2 md:top-2 md:px-5 md:py-4">
            <p className="text-xs font-bold text-amber-300">MODE 01</p>
            <p className="font-bold text-white">📝 Text to Video</p>
          </div>
          <div className="absolute -right-1 top-12 rounded-2xl border border-cyan-400/60 bg-[#06161f] px-4 py-3 text-sm shadow-xl md:-right-2 md:top-16 md:px-5 md:py-4">
            <p className="text-xs font-bold text-cyan-300">MODE 02</p>
            <p className="font-bold text-white">🖼️ Image to Video</p>
          </div>
          <div className="absolute -right-2 bottom-2 rounded-2xl border border-pink-400/60 bg-[#1f0814] px-4 py-3 text-sm shadow-xl md:-right-4 md:bottom-4 md:px-5 md:py-4">
            <p className="text-xs font-bold text-pink-300">MODE 03</p>
            <p className="font-bold text-white">🎞️ Video to Video</p>
          </div>
          <div className="absolute bottom-0 left-2 rounded-2xl border border-emerald-400/60 bg-[#062018] px-4 py-2 text-sm shadow-xl md:bottom-2 md:left-4 md:px-5 md:py-3">
            <p className="font-bold text-emerald-300">● Video Ready</p>
          </div>
        </div>
      </section>

      {/* Modes */}
      <section id="tools" className="relative z-10 mx-auto max-w-7xl scroll-mt-6 px-4 pb-16 md:px-12 md:pb-20">
        <div className="text-center">
          <p className="text-sm font-extrabold uppercase tracking-widest text-fuchsia-300">Our Modes</p>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Choose how you want to create</h2>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3">
          {modes.map((m, i) => (
            <Link
              key={m.title}
              href={m.href}
              className={`anim-fade-up lift block rounded-3xl bg-gradient-to-br ${m.card} p-6 shadow-xl md:p-8`}
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-5xl">{m.icon}</span>
                <span className="rounded-full bg-black/30 px-3 py-1 text-sm font-extrabold text-white">{m.no}</span>
              </div>
              <h3 className="mt-6 text-2xl font-extrabold text-white">{m.title}</h3>
              <p className="mt-3 text-base font-medium text-white/95">{m.desc}</p>
              <span className="mt-6 inline-block rounded-full bg-white px-5 py-2 text-sm font-bold text-gray-900">Try it →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Styles */}
      <section id="styles" className="relative z-10 mx-auto max-w-7xl scroll-mt-6 px-4 pb-16 md:px-12 md:pb-20">
        <div className="text-center">
          <p className="text-sm font-extrabold uppercase tracking-widest text-cyan-300">Video Styles</p>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Pick your look</h2>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3 md:mt-12 md:gap-4">
          {styles.map((s, i) => (
            <Link
              key={s.name}
              href={`/dashboard?style=${encodeURIComponent(s.name)}`}
              className="anim-fade-up pill block"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <span className={`block rounded-full bg-gradient-to-r ${s.color} px-4 py-2 text-xs font-bold text-white shadow-lg md:px-6 md:py-3 md:text-sm`}>
                {s.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Ticker */}
      <section className="relative z-10 overflow-hidden border-y border-white/15 bg-white/[0.05] py-4">
        <div className="anim-marquee flex w-max gap-12 whitespace-nowrap text-sm font-extrabold uppercase tracking-widest">
          {[...styles, ...styles].map((t, i) => (
            <span key={i} className={`flex items-center gap-12 ${palette[i % palette.length]}`}>
              {t.name}
              <span className="text-yellow-300">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 md:px-12 md:py-20">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`anim-fade-up group rounded-2xl border bg-gradient-to-b p-6 transition duration-300 hover:-translate-y-2 ${f.card}`}
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <span className="inline-block text-4xl transition group-hover:scale-125">{f.icon}</span>
              <h3 className={`mt-4 text-lg font-extrabold ${f.text}`}>{f.title}</h3>
              <p className="mt-2 text-sm font-medium text-gray-100">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Currently working on */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-10 text-center md:px-12">
        <p className="text-base font-semibold text-gray-200 md:text-lg">
          Currently working on:{" "}
          <span className="bg-gradient-to-r from-cyan-300 to-pink-300 bg-clip-text font-extrabold text-transparent">{typed}</span>
        </p>
      </section>

      {/* About */}
      <section id="about" className="relative z-10 mx-auto max-w-4xl scroll-mt-6 px-4 pb-16 text-center md:px-12 md:pb-20">
        <p className="text-sm font-extrabold uppercase tracking-widest text-emerald-300">About</p>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Built for creators</h2>
        <p className="mt-6 text-base font-medium text-gray-200 md:text-lg">
          AI-Video-Generate helps you turn text, images and videos into cinematic clips. Choose a mode, pick a style, and let AI handle the rest.
        </p>
      </section>

      {/* Contact */}
      <section id="contact" className="relative z-10 mx-auto max-w-4xl scroll-mt-6 px-4 pb-20 text-center md:px-12 md:pb-24">
        <p className="text-sm font-extrabold uppercase tracking-widest text-blue-300">Contact</p>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Let&apos;s talk</h2>
        <a href="mailto:support@example.com" className="mt-6 inline-block rounded-full border border-blue-400/60 bg-blue-500/10 px-6 py-3 text-sm font-bold text-blue-200 transition hover:bg-blue-500/20 md:text-base">
          support@example.com
        </a>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 md:px-12 md:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-cyan-500 p-8 text-center shadow-2xl shadow-fuchsia-700/40 md:p-16">
          <h2 className="relative text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Start creating your first AI video today</h2>
          <p className="relative mt-4 text-base font-medium text-white md:text-lg">Pick a mode, write your idea, and let the AI do the rest.</p>
          <Link href="/dashboard" className="relative mt-8 inline-block rounded-full bg-white px-9 py-4 font-extrabold text-fuchsia-700 transition hover:scale-105">
            Start Creating →
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/15 px-4 py-8 text-center text-sm font-medium text-gray-300">
        © 2026 <span className="font-bold text-purple-300">AI-Video-Generate</span>. All rights reserved.
      </footer>

      {/* Watch Demo popup */}
      {showDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4" onClick={() => setShowDemo(false)}>
          <div className="anim-fade-up relative w-full max-w-2xl rounded-3xl border border-cyan-400/50 bg-[#0d0a1f] p-6 text-center shadow-2xl md:p-8" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setShowDemo(false)}
              className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white hover:bg-white/20"
            >
              ✕
            </button>
            <div className="flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-cyan-500">
              <span className="text-6xl">▶</span>
            </div>
            <h3 className="mt-6 text-xl font-extrabold text-white md:text-2xl">Demo video coming soon</h3>
            <p className="mt-2 text-gray-300">Your demo video will be added here after deployment.</p>
          </div>
        </div>
      )}
    </main>
  );
}