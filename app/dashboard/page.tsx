"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

type Mode = "text" | "image" | "video";
type View = "dashboard" | Mode | "projects" | "templates" | "subscriptions" | "settings" | "help";
type Tier = "fast" | "standard" | "premium";
type PlanId = "free" | "starter" | "pro" | "studio";
type Status = "processing" | "done" | "failed";

type Model = {
  id: string;
  name: string;
  mode: Mode;
  tier: Tier;
  endpoint: string;
  resolutions: string[];
  credits: Record<string, number>;
  audioCredits?: number;
};

type Form = {
  modelId: string;
  duration: number;
  resolution: string;
  style: string;
  language: string;
  customLanguage: string;
  voice: string;
  captions: boolean;
  audio: boolean;
  prompt: string;
  script: string;
  fileName: string;
};

type Project = {
  id: number;
  title: string;
  mode: Mode;
  model: string;
  style: string;
  duration: number;
  resolution: string;
  audio: boolean;
  credits: number;
  startAt: number;
  endAt: number;
  willFail: boolean;
  time: string;
  gradient: string;
};

const DAY = 24 * 60 * 60 * 1000;

const modeMeta: Record<Mode, { label: string; icon: string; gradient: string }> = {
  text: { label: "Text to Video", icon: "📝", gradient: "from-amber-500 to-orange-600" },
  image: { label: "Image to Video", icon: "🖼️", gradient: "from-cyan-500 to-blue-600" },
  video: { label: "Video to Video", icon: "🎞️", gradient: "from-pink-500 to-fuchsia-600" },
};

const models: Model[] = [
  { id: "h3t-t2v", name: "MiniMax H3 Max Turbo", mode: "text", tier: "fast", endpoint: "minimax/h3-max-turbo/text-to-video", resolutions: ["480p", "768p", "1080p"], credits: { "480p": 3, "768p": 4, "1080p": 8 } },
  { id: "sd2m-t2v", name: "Seedance 2.0 Mini", mode: "text", tier: "standard", endpoint: "bytedance/seedance-2.0/mini/text-to-video", resolutions: ["480p", "720p"], credits: { "480p": 7, "720p": 16 } },
  { id: "kl3-t2v", name: "Kling v3 Pro", mode: "text", tier: "standard", endpoint: "fal-ai/kling-video/v3/pro/text-to-video", resolutions: ["720p", "1080p"], credits: { "720p": 12, "1080p": 12 }, audioCredits: 18 },
  { id: "h3t-i2v", name: "MiniMax H3 Max Turbo", mode: "image", tier: "fast", endpoint: "minimax/h3-max-turbo/image-to-video", resolutions: ["480p", "768p", "1080p"], credits: { "480p": 3, "768p": 4, "1080p": 8 } },
  { id: "sd2m-i2v", name: "Seedance 2.0 Mini", mode: "image", tier: "standard", endpoint: "bytedance/seedance-2.0/mini/image-to-video", resolutions: ["480p", "720p"], credits: { "480p": 7, "720p": 16 } },
  { id: "kl3-i2v", name: "Kling v3 Pro", mode: "image", tier: "standard", endpoint: "fal-ai/kling-video/v3/pro/image-to-video", resolutions: ["720p", "1080p"], credits: { "720p": 12, "1080p": 12 }, audioCredits: 18 },
  { id: "kl4-v2v", name: "Kling v4 Flash", mode: "video", tier: "standard", endpoint: "kling/v4/flash/video-to-video", resolutions: ["720p"], credits: { "720p": 7 } },
  { id: "o3-v2v", name: "Kling O3 Pro Edit", mode: "video", tier: "premium", endpoint: "fal-ai/kling-video/o3/pro/video-to-video/edit", resolutions: ["1080p"], credits: { "1080p": 18 } },
];

const resRank: Record<string, number> = { "480p": 1, "720p": 2, "768p": 2, "1080p": 3, "4K": 4 };
const tierBase: Record<Tier, number> = { fast: 30, standard: 75, premium: 110 };
const resMult: Record<string, number> = { "480p": 0.8, "720p": 1, "768p": 1, "1080p": 1.4 };

function estimateSeconds(model: Model, duration: number, resolution: string, audio: boolean) {
  return Math.round(tierBase[model.tier] * (resMult[resolution] ?? 1) + duration * 4 + (audio ? 15 : 0));
}

function fmt(ms: number) {
  if (ms <= 0) return "0m";
  const h = Math.floor(ms / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h`;
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function statusOf(x: Project, now: number): Status {
  if (now < x.endAt) return "processing";
  return x.willFail ? "failed" : "done";
}

const plans: Record<PlanId, { name: string; price: string; credits: number; tiers: Tier[]; maxRes: number; audio: boolean; voice: boolean; perks: string[] }> = {
  free: { name: "Free", price: "$0", credits: 50, tiers: ["fast"], maxRes: 2, audio: false, voice: false, perks: ["50 credits", "Valid for 1 day", "Fast models only", "Up to 768p", "No audio or voiceover"] },
  starter: { name: "Starter", price: "$9/mo", credits: 500, tiers: ["fast", "standard"], maxRes: 2, audio: false, voice: true, perks: ["500 credits", "Fast + Standard models", "Up to 768p", "ElevenLabs voiceover", "No daily limit"] },
  pro: { name: "Pro", price: "$25/mo", credits: 1500, tiers: ["fast", "standard", "premium"], maxRes: 3, audio: true, voice: true, perks: ["1,500 credits", "All models", "Up to 1080p", "Audio + voiceover", "No daily limit"] },
  studio: { name: "Studio", price: "$69/mo", credits: 5000, tiers: ["fast", "standard", "premium"], maxRes: 4, audio: true, voice: true, perks: ["5,000 credits", "All models", "Highest priority queue", "Team access", "No daily limit"] },
};

const styles = ["Cinematic", "Anime", "Cyberpunk", "Realistic", "3D Render", "Watercolor", "Pixel Art", "Noir", "Retro Synthwave", "Documentary"];
const languages = ["All", "English", "Urdu", "Hindi", "Arabic", "Spanish", "French", "German", "Chinese", "Japanese", "Custom"];
const voices = ["All voices (auto)", "Rachel", "Adam", "Bella", "Antoni", "Elli", "Josh"];
const durations = [5, 10, 15];

const templates = [
  { title: "Product Ad", prompt: "A sleek product rotating on a glowing pedestal, studio lighting, cinematic", gradient: "from-amber-500 to-orange-600" },
  { title: "City Night", prompt: "Rain-soaked neon city street at night, camera slowly moving forward", gradient: "from-cyan-500 to-blue-600" },
  { title: "Anime Scene", prompt: "Anime hero standing on a cliff at sunset, wind blowing the cape", gradient: "from-pink-500 to-fuchsia-600" },
  { title: "Nature Drone", prompt: "Drone shot flying over misty mountains and a turquoise lake at dawn", gradient: "from-emerald-500 to-teal-600" },
  { title: "Explainer", prompt: "Clean animated explainer with icons floating into place, soft blue palette", gradient: "from-sky-500 to-indigo-600" },
  { title: "Music Visual", prompt: "Abstract colorful waves pulsing to the beat, dreamy purple light", gradient: "from-violet-500 to-purple-700" },
];

// startAt -1 = pichle cycle ke sample projects, credits calculation mein shamil nahi
const initialProjects: Project[] = [
  { id: 1, title: "Sunset City", mode: "text", model: "MiniMax H3 Max Turbo", style: "Cinematic", duration: 5, resolution: "768p", audio: false, credits: 20, startAt: -1, endAt: 0, willFail: false, time: "2 days ago", gradient: "from-amber-500 to-orange-600" },
  { id: 2, title: "Dragon Flight", mode: "image", model: "Kling v3 Pro", style: "Anime", duration: 10, resolution: "720p", audio: false, credits: 120, startAt: -1, endAt: 0, willFail: false, time: "3 days ago", gradient: "from-cyan-500 to-blue-600" },
  { id: 3, title: "Neon Racer", mode: "video", model: "Kling v4 Flash", style: "Cyberpunk", duration: 5, resolution: "720p", audio: false, credits: 35, startAt: -1, endAt: 0, willFail: true, time: "4 days ago", gradient: "from-pink-500 to-fuchsia-600" },
];

const navItems: { label: string; icon: string; view: View }[] = [
  { label: "Dashboard", icon: "🏠", view: "dashboard" },
  { label: "Text to Video", icon: "📝", view: "text" },
  { label: "Image to Video", icon: "🖼️", view: "image" },
  { label: "Video to Video", icon: "🎞️", view: "video" },
  { label: "My Projects", icon: "📁", view: "projects" },
  { label: "Templates", icon: "🧩", view: "templates" },
  { label: "Subscriptions", icon: "💳", view: "subscriptions" },
  { label: "Settings", icon: "⚙️", view: "settings" },
  { label: "Help", icon: "❓", view: "help" },
];

const field = "w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-fuchsia-400";
const chip = (on: boolean, grad = "from-purple-600 to-fuchsia-600") =>
  `rounded-full px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
    on ? `bg-gradient-to-r ${grad} text-white shadow-lg` : "bg-white/10 text-gray-200 hover:bg-white/20"
  }`;

const defaultForm = (mode: Mode): Form => {
  const first = models.find((m) => m.mode === mode)!;
  return {
    modelId: first.id,
    duration: 5,
    resolution: first.resolutions[0],
    style: "All",
    language: "All",
    customLanguage: "",
    voice: "All voices (auto)",
    captions: true,
    audio: false,
    prompt: "",
    script: "",
    fileName: "",
  };
};

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4 md:p-5">
      <p className="mb-3 text-sm font-extrabold uppercase tracking-wider text-fuchsia-300">{title}</p>
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const [view, setView] = useState<View>("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [plan, setPlan] = useState<PlanId>("free");
  const [planCredits, setPlanCredits] = useState(plans.free.credits);
  const [cycleStart, setCycleStart] = useState(0);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [paidDays, setPaidDays] = useState<1 | 30>(30);
  const [now, setNow] = useState(0);
  const [forms, setForms] = useState<Record<Mode, Form>>({
    text: defaultForm("text"),
    image: defaultForm("image"),
    video: defaultForm("video"),
  });
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [message, setMessage] = useState("");
  const [settings, setSettings] = useState({ name: "Creator", emailNotify: true, autoCaptions: true });

  // Timer: sirf callbacks mein state update hota hai
  useEffect(() => {
    const boot = setTimeout(() => {
      const t = Date.now();
      setNow(t);
      setExpiresAt(t + DAY);
    }, 0);
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(boot);
      clearInterval(iv);
    };
  }, []);

  const p = plans[plan];
  const expired = expiresAt !== null && now > expiresAt;
  const validLeft = expiresAt !== null ? Math.max(0, expiresAt - now) : 0;

  // Credits time se derive hote hain: failed video ke credits apne aap wapas
  const creditsUsed = projects
    .filter((x) => x.startAt >= cycleStart && statusOf(x, now) !== "failed")
    .reduce((s, x) => s + x.credits, 0);
  const credits = Math.max(0, planCredits - creditsUsed);

  const totalVideos = projects.length;
  const completed = projects.filter((x) => statusOf(x, now) === "done").length;
  const failed = projects.filter((x) => statusOf(x, now) === "failed").length;
  const processing = projects.filter((x) => statusOf(x, now) === "processing").length;

  const go = (v: View) => {
    setView(v);
    setMessage("");
    setMenuOpen(false);
  };

  const updateForm = (m: Mode, patch: Partial<Form>) => {
    setForms((prev) => ({ ...prev, [m]: { ...prev[m], ...patch } }));
  };

  const lockMsg = (what: string) =>
    setMessage(`${what} is not available on your ${p.name} plan. Upgrade from Subscriptions.`);

  const selectModel = (m: Mode, model: Model) => {
    if (!p.tiers.includes(model.tier)) return lockMsg(model.name);
    const okRes = model.resolutions.filter((r) => resRank[r] <= p.maxRes);
    updateForm(m, { modelId: model.id, resolution: okRes[0] ?? model.resolutions[0], audio: false });
    setMessage("");
  };

  const estimate = (m: Mode) => {
    const f = forms[m];
    const model = models.find((x) => x.id === f.modelId)!;
    const perSec = f.audio && model.audioCredits ? model.audioCredits : model.credits[f.resolution] ?? 0;
    return { perSec, total: perSec * f.duration };
  };

  const choosePlan = (id: PlanId) => {
    setPlan(id);
    setPlanCredits(plans[id].credits);
    setCycleStart(now);
    if (id === "free") {
      setExpiresAt(now + DAY);
      setMessage("Free plan is active. Its 50 credits are valid for 1 day only.");
    } else {
      setExpiresAt(now + paidDays * DAY);
      setMessage(`${plans[id].name} plan is active. Credits are valid for ${paidDays === 1 ? "1 day" : "30 days"}. No daily limit.`);
    }
  };

  const changeValidity = (d: 1 | 30) => {
    setPaidDays(d);
    if (plan !== "free") setExpiresAt(now + d * DAY);
    setMessage(`Paid plan validity set to ${d === 1 ? "1 day" : "30 days"}.`);
  };

  const generate = (m: Mode) => {
    const f = forms[m];
    const model = models.find((x) => x.id === f.modelId)!;

    if (expired) {
      return setMessage(
        plan === "free"
          ? "Your free credits expired after 1 day. Please choose a paid plan."
          : "Your credit validity has expired. Please renew your plan."
      );
    }
    if (!p.tiers.includes(model.tier)) return lockMsg(model.name);
    if (resRank[f.resolution] > p.maxRes) return lockMsg(`${f.resolution} resolution`);
    if (f.audio && !p.audio) return lockMsg("Audio");
    if (f.script.trim() && !p.voice) return lockMsg("ElevenLabs voiceover");
    if (m === "text" && !f.prompt.trim()) return setMessage("Please write a video prompt first.");
    if (m !== "text" && !f.fileName) return setMessage(`Please upload an ${m === "image" ? "image" : "video"} first.`);
    if (f.language === "Custom" && !f.customLanguage.trim()) return setMessage("Please type a custom language name.");

    const { total } = estimate(m);
    if (total > credits) {
      return setMessage(`Not enough credits. This video needs ${total} credits, and you have ${credits}.`);
    }

    const secs = estimateSeconds(model, f.duration, f.resolution, f.audio);
    const start = now;
    const title = (m === "text" ? f.prompt : f.fileName).trim().slice(0, 40) || "Untitled";

    setProjects((list) => [
      {
        id: start + Math.floor(Math.random() * 1000),
        title,
        mode: m,
        model: model.name,
        style: f.style,
        duration: f.duration,
        resolution: f.resolution,
        audio: f.audio,
        credits: total,
        startAt: start,
        endAt: start + secs * 1000,
        willFail: Math.random() < 0.1,
        time: "Just now",
        gradient: modeMeta[m].gradient,
      },
      ...list,
    ]);
    updateForm(m, { prompt: "", script: "", fileName: "" });
    setMessage(`Video started. Estimated time: ${secs} seconds. ${total} credits reserved. Credits left: ${credits - total}.`);
  };

  const download = (x: Project) => {
    const text = [
      "AI-Video-Generate - Project Info",
      `Title: ${x.title}`,
      `Mode: ${modeMeta[x.mode].label}`,
      `Model: ${x.model}`,
      `Style: ${x.style}`,
      `Duration: ${x.duration} sec`,
      `Resolution: ${x.resolution}`,
      `Audio: ${x.audio ? "ON" : "OFF"}`,
      `Credits used: ${x.credits}`,
      "",
      "Note: This is a demo file. The real MP4 will download after the fal.ai connection is set up.",
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${x.title.replace(/[^a-z0-9]+/gi, "-") || "project"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (s: Status) =>
    s === "done" ? "bg-emerald-500/25 text-emerald-200" : s === "failed" ? "bg-red-500/25 text-red-200" : "bg-amber-500/25 text-amber-200";
  const statusText = (s: Status) => (s === "done" ? "✅ Completed" : s === "failed" ? "❌ Failed" : "⏳ Processing");

  const renderStats = () => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {[
        { label: "Total Videos", value: totalVideos, color: "text-white" },
        { label: "Completed", value: completed, color: "text-emerald-300" },
        { label: "Processing", value: processing, color: "text-amber-300" },
        { label: "Failed", value: failed, color: "text-red-300" },
        { label: "Credits Used", value: creditsUsed, color: "text-fuchsia-300" },
        { label: "Credits Left", value: credits, color: "text-cyan-300" },
      ].map((s) => (
        <div key={s.label} className="rounded-2xl border border-white/10 bg-black/30 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{s.label}</p>
          <p className={`mt-2 text-2xl font-extrabold ${s.color}`}>{s.value}</p>
        </div>
      ))}
    </div>
  );

  const renderPlanBoxes = () => (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-3xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-orange-600/5 p-5 md:p-6">
        <p className="text-sm font-bold uppercase tracking-wider text-amber-300">Free Plan</p>
        <p className="mt-2 text-3xl font-extrabold">{plan === "free" ? credits : 0} <span className="text-base text-gray-300">credits</span></p>
        <p className="mt-2 text-sm text-gray-200">50 credits • Valid for 1 day • No daily reset</p>
        <p className="mt-3 text-sm font-bold">
          {plan !== "free" ? (
            <span className="text-gray-400">Inactive (a paid plan is active)</span>
          ) : expired ? (
            <span className="text-red-300">❌ Expired (1 day is over)</span>
          ) : (
            <span className="text-emerald-300">✅ Active • Time left: {fmt(validLeft)}</span>
          )}
        </p>
      </div>

      <div className="rounded-3xl border border-fuchsia-400/40 bg-gradient-to-br from-fuchsia-500/20 to-purple-700/5 p-5 md:p-6">
        <p className="text-sm font-bold uppercase tracking-wider text-fuchsia-300">Paid Plan</p>
        {plan === "free" ? (
          <>
            <p className="mt-2 text-xl font-extrabold">No paid plan active</p>
            <p className="mt-2 text-sm text-gray-200">Choose Starter ($9), Pro ($25) or Studio ($69). No daily limit.</p>
            <button onClick={() => go("subscriptions")} className="mt-4 rounded-full bg-white px-5 py-2 text-sm font-extrabold text-fuchsia-700 transition hover:scale-105">
              Upgrade
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-xl font-extrabold">{p.name} • {p.price}</p>
            <p className="mt-2 text-3xl font-extrabold">{credits} <span className="text-base text-gray-300">credits</span></p>
            <p className="mt-2 text-sm text-gray-200">Validity: {paidDays === 1 ? "1 day" : "30 days"} • No daily limit</p>
            <p className="mt-3 text-sm font-bold">
              {expired ? (
                <span className="text-red-300">❌ Validity expired</span>
              ) : (
                <span className="text-emerald-300">✅ Active • Time left: {fmt(validLeft)}</span>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );

  const renderCard = (x: Project) => {
    const s = statusOf(x, now);
    const total = Math.max(1, x.endAt - x.startAt);
    const remaining = Math.max(0, Math.ceil((x.endAt - now) / 1000));
    const pct = s === "processing" ? Math.min(100, Math.round(((now - x.startAt) / total) * 100)) : 100;

    return (
      <div key={x.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0a1f] transition hover:-translate-y-1">
        <div className={`relative flex aspect-video items-center justify-center bg-gradient-to-br ${x.gradient}`}>
          {s === "processing" ? (
            <span className="rounded-full bg-black/50 px-4 py-2 text-sm font-extrabold">⏳ {remaining}s left</span>
          ) : s === "failed" ? (
            <span className="rounded-full bg-black/50 px-4 py-2 text-sm font-extrabold">❌ Failed</span>
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-gray-900">▶</span>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-xs font-bold">{x.style}</span>
          <span className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-xs font-bold ${statusBadge(s)}`}>{statusText(s)}</span>
        </div>

        {s === "processing" && (
          <div className="h-1.5 w-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        )}

        <div className="p-4">
          <p className="truncate font-bold">{x.title}</p>
          <p className="mt-1 text-xs text-gray-400">{modeMeta[x.mode].label} • {x.model}</p>
          <p className="mt-1 text-xs text-gray-400">{x.duration}s • {x.resolution} • {x.credits} credits • {x.time}</p>
          {s === "done" && (
            <button onClick={() => download(x)} className="mt-3 w-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 py-2 text-sm font-bold transition hover:scale-[1.02]">
              ⬇ Download
            </button>
          )}
          {s === "failed" && <p className="mt-3 text-xs font-semibold text-red-300">Credits have been refunded.</p>}
        </div>
      </div>
    );
  };

  const renderDashboard = () => (
    <>
      <section className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-cyan-500 p-5 shadow-2xl sm:flex-row sm:items-center sm:justify-between md:p-8">
        <div>
          <p className="text-xl font-extrabold md:text-2xl">Welcome Back, {settings.name}! 👋</p>
          <p className="mt-1 text-sm font-medium text-white/90">Pick a mode and create your next AI video.</p>
        </div>
        <button onClick={() => go("subscriptions")} className="w-fit rounded-full bg-white px-5 py-2 text-sm font-extrabold text-fuchsia-700 transition hover:scale-105">
          View plans
        </button>
      </section>

      {renderPlanBoxes()}
      {renderStats()}

      <section>
        <h2 className="mb-4 text-lg font-extrabold md:text-xl">Quick Create</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">
          {(["text", "image", "video"] as Mode[]).map((m) => (
            <button key={m} onClick={() => go(m)} className={`rounded-2xl bg-gradient-to-br ${modeMeta[m].gradient} p-5 text-left transition hover:-translate-y-1 md:p-6`}>
              <span className="text-4xl">{modeMeta[m].icon}</span>
              <p className="mt-4 text-lg font-extrabold">{modeMeta[m].label}</p>
              <span className="mt-4 inline-block rounded-full bg-black/30 px-4 py-1.5 text-sm font-bold">Create →</span>
            </button>
          ))}
          <button onClick={() => go("templates")} className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-left transition hover:-translate-y-1 md:p-6">
            <span className="text-4xl">🧩</span>
            <p className="mt-4 text-lg font-extrabold">Templates</p>
            <span className="mt-4 inline-block rounded-full bg-black/30 px-4 py-1.5 text-sm font-bold">Browse →</span>
          </button>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold md:text-xl">Recent Projects</h2>
          <button onClick={() => go("projects")} className="text-sm font-bold text-fuchsia-300 hover:text-fuchsia-200">View all →</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">{projects.slice(0, 4).map(renderCard)}</div>
      </section>
    </>
  );

  const renderGenerator = (m: Mode) => {
    const f = forms[m];
    const list = models.filter((x) => x.mode === m);
    const model = list.find((x) => x.id === f.modelId) ?? list[0];
    const { perSec, total } = estimate(m);
    const meta = modeMeta[m];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold md:text-2xl">{meta.icon} {meta.label}</h2>
          <button onClick={() => go("dashboard")} className={chip(false)}>Close ✕</button>
        </div>

        <Block title="1. AI Model">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((x) => {
              const isLocked = !p.tiers.includes(x.tier);
              const on = x.id === model.id;
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => selectModel(m, x)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    on ? `bg-gradient-to-br ${meta.gradient} border-white/40` : "border-white/15 bg-black/40 hover:border-white/30"
                  } ${isLocked ? "opacity-50" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{x.name}</span>
                    <span>{isLocked ? "🔒" : "✅"}</span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-white/80">{x.tier} tier</p>
                  <p className="mt-1 break-all text-[11px] text-white/60">{x.endpoint}</p>
                </button>
              );
            })}
          </div>
        </Block>

        <Block title="2. Duration">
          <div className="flex flex-wrap gap-2">
            {durations.map((d) => (
              <button key={d} type="button" onClick={() => updateForm(m, { duration: d })} className={chip(f.duration === d, meta.gradient)}>
                {d} sec
              </button>
            ))}
          </div>
        </Block>

        <Block title="3. Resolution">
          <div className="flex flex-wrap gap-2">
            {model.resolutions.map((r) => {
              const isLocked = resRank[r] > p.maxRes;
              return (
                <button key={r} type="button" disabled={isLocked} onClick={() => updateForm(m, { resolution: r })} className={chip(f.resolution === r, meta.gradient)}>
                  {r} {isLocked ? "🔒" : ""}
                </button>
              );
            })}
          </div>
        </Block>

        <Block title="4. Style">
          <div className="flex flex-wrap gap-2">
            {["All", ...styles].map((s) => (
              <button key={s} type="button" onClick={() => updateForm(m, { style: s })} className={chip(f.style === s, meta.gradient)}>
                {s}
              </button>
            ))}
          </div>
        </Block>

        <Block title="5. Language and Voice (ElevenLabs)">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-200">Language</label>
              <select value={f.language} onChange={(e) => updateForm(m, { language: e.target.value })} className={field}>
                {languages.map((l) => (
                  <option key={l} value={l} className="bg-[#0d0a1f]">{l}</option>
                ))}
              </select>
              {f.language === "Custom" && (
                <input
                  value={f.customLanguage}
                  onChange={(e) => updateForm(m, { customLanguage: e.target.value })}
                  placeholder="Type your language (e.g. Punjabi)"
                  className={`${field} mt-3`}
                />
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-200">
                Voice {!p.voice && <span className="text-yellow-300">🔒 Starter plan and up</span>}
              </label>
              <select value={f.voice} disabled={!p.voice} onChange={(e) => updateForm(m, { voice: e.target.value })} className={`${field} disabled:opacity-40`}>
                {voices.map((v) => (
                  <option key={v} value={v} className="bg-[#0d0a1f]">{v}</option>
                ))}
              </select>
            </div>
          </div>
        </Block>

        <Block title="6. Captions and Audio">
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-200">Captions</span>
              <button type="button" onClick={() => updateForm(m, { captions: !f.captions })} className={chip(f.captions, meta.gradient)}>
                {f.captions ? "ON" : "OFF"}
              </button>
            </div>
            {model.audioCredits && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-200">Audio {!p.audio && "🔒 Pro plan and up"}</span>
                <button type="button" disabled={!p.audio} onClick={() => updateForm(m, { audio: !f.audio })} className={chip(f.audio, meta.gradient)}>
                  {f.audio ? "ON" : "OFF"}
                </button>
              </div>
            )}
          </div>
        </Block>

        <Block title={m === "text" ? "7. Prompt" : m === "image" ? "7. Upload Image" : "7. Upload Video"}>
          {m === "text" ? (
            <textarea
              value={f.prompt}
              onChange={(e) => updateForm(m, { prompt: e.target.value })}
              placeholder="Describe your video here..."
              rows={4}
              className={`${field} resize-none`}
            />
          ) : (
            <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/25 bg-black/40 p-6 text-center hover:border-fuchsia-400">
              <span className="text-4xl">{m === "image" ? "🖼️" : "🎬"}</span>
              <span className="mt-2 font-bold">{m === "image" ? "Click to select an image" : "Click to select a video"}</span>
              <span className="mt-1 break-all text-xs text-gray-400">{f.fileName || "No file selected"}</span>
              <input
                type="file"
                accept={m === "image" ? "image/*" : "video/*"}
                className="hidden"
                onChange={(e) => updateForm(m, { fileName: e.target.files?.[0]?.name ?? "" })}
              />
            </label>
          )}
        </Block>

        {m !== "text" && (
          <Block title="8. Prompt (optional)">
            <textarea
              value={f.prompt}
              onChange={(e) => updateForm(m, { prompt: e.target.value })}
              placeholder="Style or motion description (optional)..."
              rows={2}
              className={`${field} resize-none`}
            />
          </Block>
        )}

        <Block title={`${m === "text" ? "8" : "9"}. Script (ElevenLabs voiceover)`}>
          <textarea
            value={f.script}
            disabled={!p.voice}
            onChange={(e) => updateForm(m, { script: e.target.value })}
            placeholder={p.voice ? "Paste your voiceover script here..." : "Voiceover is available from the Starter plan"}
            rows={4}
            className={`${field} resize-none disabled:opacity-40`}
          />
        </Block>

        <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
          <p className="text-sm font-semibold text-gray-200">
            Cost: <span className="font-extrabold text-white">{total} credits</span> ({f.duration} sec × {perSec} credits/sec)
          </p>
          <p className="mt-1 text-xs text-gray-400">
            You have {credits} credits • Estimated time: {estimateSeconds(model, f.duration, f.resolution, f.audio)} seconds
          </p>
        </div>

        <button
          type="button"
          onClick={() => generate(m)}
          className={`w-full rounded-2xl bg-gradient-to-r ${meta.gradient} py-4 font-extrabold text-white shadow-xl transition hover:scale-[1.01]`}
        >
          Generate Video
        </button>
      </div>
    );
  };

  const renderProjects = () => (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold md:text-2xl">📁 My Projects</h2>
        <button
          onClick={() => {
            setProjects([]);
            setMessage("All projects cleared. Your credits stay the same.");
          }}
          className={chip(false)}
        >
          Clear all
        </button>
      </div>
      {renderStats()}
      {projects.length === 0 ? (
        <p className="text-gray-300">No projects yet. Generate a video to get started.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">{projects.map(renderCard)}</div>
      )}
    </div>
  );

  const renderTemplates = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold md:text-2xl">🧩 Templates</h2>
      <div className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {templates.map((t) => (
          <div key={t.title} className={`rounded-2xl bg-gradient-to-br ${t.gradient} p-6`}>
            <p className="text-lg font-extrabold">{t.title}</p>
            <p className="mt-2 text-sm font-medium text-white/90">{t.prompt}</p>
            <button
              onClick={() => {
                updateForm("text", { prompt: t.prompt });
                go("text");
              }}
              className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-gray-900 transition hover:scale-105"
            >
              Use template →
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSubscriptions = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold md:text-2xl">💳 Subscriptions</h2>

      <div className="rounded-2xl border border-white/15 bg-black/30 p-4 md:p-5">
        <p className="mb-3 text-sm font-extrabold uppercase tracking-wider text-fuchsia-300">Paid plan validity (your choice)</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => changeValidity(1)} className={chip(paidDays === 1, "from-amber-500 to-orange-600")}>Use for 1 day</button>
          <button onClick={() => changeValidity(30)} className={chip(paidDays === 30, "from-cyan-500 to-blue-600")}>Use for 30 days</button>
        </div>
        <p className="mt-3 text-xs text-gray-300">Paid plans have no daily limit. The Free plan is always valid for 1 day.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
        {(Object.keys(plans) as PlanId[]).map((id) => {
          const pl = plans[id];
          const current = id === plan;
          return (
            <div key={id} className={`rounded-3xl border-2 bg-white/[0.05] p-6 ${current ? "border-fuchsia-400" : "border-white/15"}`}>
              <p className="text-xl font-extrabold">{pl.name}</p>
              <p className="mt-2 text-3xl font-extrabold">{pl.price}</p>
              <ul className="mt-5 space-y-2 text-sm text-gray-200">
                {pl.perks.map((x) => (
                  <li key={x}>✔ {x}</li>
                ))}
              </ul>
              <button
                onClick={() => choosePlan(id)}
                disabled={current}
                className="mt-6 w-full rounded-full bg-gradient-to-r from-purple-600 to-pink-500 py-3 font-bold text-white transition hover:scale-105 disabled:opacity-50"
              >
                {current ? "Current plan" : "Select plan"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-xl font-extrabold md:text-2xl">⚙️ Settings</h2>
      <Block title="Profile">
        <label className="mb-1.5 block text-sm font-semibold text-gray-200">Display name</label>
        <input value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} className={field} />
      </Block>
      <Block title="Preferences">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Email notifications</span>
            <button type="button" onClick={() => setSettings({ ...settings, emailNotify: !settings.emailNotify })} className={chip(settings.emailNotify)}>
              {settings.emailNotify ? "ON" : "OFF"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Auto captions by default</span>
            <button type="button" onClick={() => setSettings({ ...settings, autoCaptions: !settings.autoCaptions })} className={chip(settings.autoCaptions)}>
              {settings.autoCaptions ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </Block>
      <button onClick={() => setMessage("Settings saved (demo mode).")} className="rounded-full bg-gradient-to-r from-purple-600 to-pink-500 px-8 py-3 font-bold text-white transition hover:scale-105">
        Save settings
      </button>
    </div>
  );

  const renderHelp = () => (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-xl font-extrabold md:text-2xl">❓ Help</h2>
      {[
        { q: "How long is the Free plan valid?", a: "The 50 Free credits are valid for 1 day only. They do not renew daily." },
        { q: "Is there a limit on paid plans?", a: "There is no daily limit. You can use your credits within 1 day or 30 days, whichever you choose." },
        { q: "How are credits charged?", a: "Credits = video seconds × model rate. Turning on audio increases the rate." },
        { q: "What if a video fails?", a: "Credits for a failed video are refunded automatically." },
        { q: "How do I download a video?", a: "When a video is completed, a Download button appears in My Projects." },
      ].map((item) => (
        <details key={item.q} className="rounded-2xl border border-white/15 bg-black/30 p-5">
          <summary className="cursor-pointer font-bold">{item.q}</summary>
          <p className="mt-3 text-sm text-gray-300">{item.a}</p>
        </details>
      ))}
      <a href="mailto:support@example.com" className="inline-block rounded-full border border-blue-400/60 bg-blue-500/10 px-6 py-3 font-bold text-blue-200 transition hover:bg-blue-500/20">
        Contact support
      </a>
    </div>
  );

  const content = () => {
    if (view === "dashboard") return renderDashboard();
    if (view === "text" || view === "image" || view === "video") return renderGenerator(view);
    if (view === "projects") return renderProjects();
    if (view === "templates") return renderTemplates();
    if (view === "subscriptions") return renderSubscriptions();
    if (view === "settings") return renderSettings();
    if (view === "help") return renderHelp();
    return null;
  };

  const title = navItems.find((n) => n.view === view)?.label ?? "Dashboard";

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#05030f] text-white">
      <style>{`
        @keyframes aurora { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(50px,-40px) scale(1.1); } 100% { transform: translate(0,0) scale(1); } }
        .anim-aurora { animation: aurora 14s ease-in-out infinite; }
      `}</style>

      <div className="anim-aurora pointer-events-none absolute -top-40 -left-40 h-[24rem] w-[24rem] rounded-full bg-purple-600/30 blur-[120px] md:h-[36rem] md:w-[36rem] md:blur-[140px]" />
      <div className="anim-aurora pointer-events-none absolute bottom-0 right-0 h-[20rem] w-[20rem] rounded-full bg-cyan-500/20 blur-[120px] md:h-[30rem] md:w-[30rem] md:blur-[140px]" />

      {/* Mobile overlay: sidebar khula ho to peeche ka hissa dark ho jaye */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMenuOpen(false)} />
      )}

      {/* Sidebar: laptop par hamesha dikhta hai, mobile par ☰ se slide hota hai */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-[#0a0716] p-5 backdrop-blur transition-transform duration-300 md:static md:z-10 md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link href="/" className="mb-8 flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-cyan-400">▶</span>
          <span>AI-Video<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Generate</span></span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((n) => (
            <button
              key={n.label}
              type="button"
              onClick={() => go(n.view)}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition ${
                view === n.view
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-600/30"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>{n.icon}</span>
              {n.label}
            </button>
          ))}
          <Link href="/login" className="mt-auto flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white">
            <span>🚪</span>Logout
          </Link>
        </nav>
      </aside>

      <div className="relative z-10 min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-lg md:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
            <p className="text-lg font-extrabold">{title}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <span className="rounded-full bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-300 md:px-4 md:text-sm">⚡ {credits} credits</span>
            <span className="rounded-full bg-fuchsia-500/20 px-3 py-1.5 text-xs font-bold text-fuchsia-300 md:px-4 md:text-sm">
              {p.name}{expired ? " (expired)" : ""}
            </span>
            {processing > 0 && (
              <span className="rounded-full bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-300 md:px-4 md:text-sm">⏳ {processing} processing</span>
            )}
          </div>
        </header>

        <div className="space-y-6 p-4 md:p-10">
          {message && (
            <div className="break-words rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200">
              {message}
            </div>
          )}
          {content()}
        </div>
      </div>
    </div>
  );
}