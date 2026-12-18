"use client";

import { ArrowUpRight, Calendar, CheckCircle2, MessageCircle, Terminal } from "lucide-react";
import { profile } from "../lib/profile";
import { trackEvent } from "../lib/analytics";

const PROOF_ITEMS = [
  {
    id: "multi-agent-live",
    name: "multi-agent-support",
    badge: "LIVE",
    badgeTone:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    detail: "LangGraph · 4 Specialists · Hybrid RRF (Recall@3 91%) · 86 tests",
    href: "https://multi-agent-support-system.vercel.app",
    external: true,
  },
  {
    id: "whatsapp-automation",
    name: "ai-whatsapp-assistant",
    badge: "18 NODES",
    badgeTone:
      "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    detail: "Bilingual English & Roman Urdu · Deterministic SQLAlchemy Commerce",
    href: "#whatsapp-assistant",
    external: false,
  },
  {
    id: "icngc-papers",
    name: "Publications",
    badge: "2 PAPERS",
    badgeTone:
      "border-stone-300 bg-stone-100 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300",
    detail: "Peer-reviewed ML diagnostics & churn prediction · Google Scholar",
    href: "#publications",
    external: false,
  },
] as const;

export default function HeroSnapshotCard() {
  const openChat = (book: boolean) => {
    trackEvent("chatbot_open", { source: book ? "hero_book_cta" : "hero_ai_cta", book });
    window.dispatchEvent(
      new CustomEvent("open-talk-to-hassan", { detail: { book } }),
    );
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 shadow-xl shadow-stone-900/5 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/85 dark:shadow-black/40">
      {/* Top subtle accent line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 px-5 py-3.5 dark:border-stone-800">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/avatar.png"
              alt="Hassan Faisal"
              width={42}
              height={42}
              className="h-10 w-10 rounded-full border border-orange-300 object-cover dark:border-orange-700"
            />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-stone-900" />
          </div>
          <div className="min-w-0 text-left">
            <p className="truncate font-display text-sm font-bold text-stone-900 dark:text-stone-100">
              {profile.name}
            </p>
            <p className="truncate font-mono text-[0.68rem] text-stone-500 dark:text-stone-400">
              AI Engineer
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[0.62rem] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 size={11} /> Open to work
        </span>
      </div>

      {/* Shipped Systems Snapshot */}
      <div className="p-5 text-left">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-widest text-stone-400">
            <Terminal size={12} className="text-orange-500" />
            Shipped Systems &amp; Proof
          </span>
          <span className="font-mono text-[0.65rem] text-stone-400">
            Lahore · UTC+5
          </span>
        </div>

        <div className="space-y-2.5">
          {PROOF_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() =>
                trackEvent("hero_proof_click", { item_id: item.id })
              }
              {...(item.external
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              className="group block rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 no-underline transition hover:border-orange-300 hover:bg-orange-50/40 dark:border-stone-800 dark:bg-stone-950/60 dark:hover:border-orange-700/80 dark:hover:bg-orange-950/20"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-mono text-xs font-semibold text-stone-800 group-hover:text-orange-600 dark:text-stone-100 dark:group-hover:text-orange-400">
                    {item.name}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[0.58rem] font-semibold ${item.badgeTone}`}
                  >
                    {item.badge}
                  </span>
                </div>
                <ArrowUpRight
                  size={13}
                  className="shrink-0 text-stone-400 transition group-hover:text-orange-500"
                />
              </div>
              <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-stone-500 dark:text-stone-400">
                {item.detail}
              </p>
            </a>
          ))}
        </div>

        {/* Interactive Footer Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-stone-200/80 pt-4 dark:border-stone-800">
          <button
            type="button"
            onClick={() => openChat(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono text-xs font-medium text-stone-700 transition hover:border-orange-300 hover:text-orange-600 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:border-orange-600 dark:hover:text-orange-400"
          >
            <MessageCircle size={13} className="text-orange-500" />
            Talk to Hassan
          </button>
          <button
            type="button"
            onClick={() => openChat(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 font-mono text-xs font-medium text-white transition hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-400"
          >
            <Calendar size={13} />
            Book 30-min call
          </button>
        </div>
      </div>
    </div>
  );
}
