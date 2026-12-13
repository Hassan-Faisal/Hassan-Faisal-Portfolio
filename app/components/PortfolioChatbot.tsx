"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  Loader2,
  Mail,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

import { SUGGESTED_PROMPTS, type SourceCitation } from "../lib/chatbot-kb";
import { profile } from "../lib/profile";
import { trackEvent } from "../lib/analytics";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  action?: "schedule";
  defaultTopic?: string;
  citations?: SourceCitation[];
  retrievedTitles?: string[];
  mode?: "gemini" | "local-fallback" | "guardrail";
  streaming?: boolean;
};

type StreamEvent =
  | {
      type: "meta";
      mode: "gemini" | "local-fallback" | "guardrail";
      model?: string;
      action?: "schedule";
      defaultTopic?: string;
      citations: SourceCitation[];
      retrievedTitles: string[];
    }
  | {
      type: "action";
      action: "schedule";
      defaultTopic?: string;
    }
  | { type: "delta"; text: string }
  | { type: "done" };

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-stone-900 dark:text-stone-100"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[0.68rem] text-stone-800 dark:bg-stone-800 dark:text-stone-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").filter((l) => l.trim().length > 0);
        const isBulletList =
          lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l.trim()));

        if (isBulletList) {
          return (
            <ul key={bIdx} className="space-y-1 pl-1">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-orange-400" />
                  <span>
                    {renderInlineFormatting(line.trim().replace(/^[-*•]\s+/, ""))}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={bIdx} className="whitespace-pre-line">
            {renderInlineFormatting(block)}
          </p>
        );
      })}
    </div>
  );
}

const MEET_TOPICS = [
  "AI Engineering Role",
  "Project / Freelance",
  "Research Collaboration",
  "Quick Intro Call",
] as const;

type AvailableDay = {
  iso: string;
  shortLabel: string;
  fullLabel: string;
  windowLabel: string;
  isWeekend: boolean;
  slots: { value: string; label: string }[];
};

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function format12Hour(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? "PM" : "AM";
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h}:${String(minute).padStart(2, "0")} ${period}`;
}

function buildAvailableDays(): AvailableDay[] {
  const nowUtcMs = Date.now();
  const minBookableMs = nowUtcMs + 60 * 60 * 1000; // at least 1 hour notice
  const nowPkt = new Date(nowUtcMs + PKT_OFFSET_MS);
  const startUtcDate = Date.UTC(
    nowPkt.getUTCFullYear(),
    nowPkt.getUTCMonth(),
    nowPkt.getUTCDate(),
  );

  const days: AvailableDay[] = [];
  for (let offset = 0; offset < 14; offset += 1) {
    const d = new Date(startUtcDate + offset * 24 * 60 * 60 * 1000);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const iso = `${yyyy}-${mm}-${dd}`;
    const dow = d.getUTCDay(); // 0=Sun .. 6=Sat
    const isWeekend = dow === 0 || dow === 6;

    // Mon–Fri: 8:00 PM – 11:00 PM PKT (last 30-min slot starts 22:30)
    // Sat–Sun: 1:00 PM – 11:00 PM PKT (last 30-min slot starts 22:30)
    const startHour = isWeekend ? 13 : 20;
    const endHour = 23;
    const slots: { value: string; label: string }[] = [];

    for (let h = startHour; h < endHour; h += 1) {
      for (const m of [0, 30]) {
        const hhStr = String(h).padStart(2, "0");
        const mmStr = String(m).padStart(2, "0");
        const slotUtcMs = Date.parse(`${iso}T${hhStr}:${mmStr}:00+05:00`);
        if (slotUtcMs >= minBookableMs) {
          slots.push({
            value: `${hhStr}:${mmStr}`,
            label: format12Hour(h, m),
          });
        }
      }
    }

    if (slots.length > 0) {
      const dayTag =
        offset === 0
          ? "Today"
          : offset === 1
            ? "Tomorrow"
            : `${DAY_NAMES[dow]} ${d.getUTCDate()}`;
      days.push({
        iso,
        shortLabel: dayTag,
        fullLabel: `${DAY_NAMES[dow]}, ${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}`,
        windowLabel: isWeekend ? "1–11 PM PKT" : "8–11 PM PKT",
        isWeekend,
        slots,
      });
    }
  }
  return days;
}

function toGoogleCalendarRangePkt(dateStr: string, timeStr: string): string {
  const start = new Date(`${dateStr}T${timeStr}:00+05:00`);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (dt: Date) =>
    dt
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  return `${fmt(start)}/${fmt(end)}`;
}

function formatVisitorLocalHint(dateStr: string, timeStr: string): string | null {
  try {
    const start = new Date(`${dateStr}T${timeStr}:00+05:00`);
    if (Number.isNaN(start.getTime())) return null;
    // Skip redundant hint if visitor is already in PKT (UTC+5 -> getTimezoneOffset === -300)
    if (start.getTimezoneOffset() === -300) return null;
    return start.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
  } catch {
    return null;
  }
}

function ScheduleMeetCard({ defaultTopic }: { defaultTopic?: string }) {
  const days = buildAvailableDays();
  const initialTopic =
    defaultTopic && (MEET_TOPICS as readonly string[]).includes(defaultTopic)
      ? defaultTopic
      : MEET_TOPICS[0];
  const [topic, setTopic] = useState<string>(initialTopic);
  const [selectedDayIso, setSelectedDayIso] = useState<string>(
    days[0]?.iso ?? "",
  );
  const activeDay =
    days.find((d) => d.iso === selectedDayIso) ?? days[0];
  const [selectedSlot, setSelectedSlot] = useState<string>(
    activeDay?.slots[0]?.value ?? "20:00",
  );
  const [name, setName] = useState<string>("");
  const [note, setNote] = useState<string>("");

  const currentSlot =
    activeDay?.slots.find((s) => s.value === selectedSlot) ??
    activeDay?.slots[0] ?? { value: "20:00", label: "8:00 PM" };

  const handleSelectDay = (day: AvailableDay) => {
    setSelectedDayIso(day.iso);
    if (!day.slots.some((s) => s.value === selectedSlot)) {
      setSelectedSlot(day.slots[0]?.value ?? "20:00");
    }
  };

  const visitorLabel = name.trim() || "Visitor";
  const dateLabel = activeDay ? activeDay.fullLabel : selectedDayIso;
  const localHint = activeDay
    ? formatVisitorLocalHint(activeDay.iso, currentSlot.value)
    : null;
  const summaryText = `Meet with Hassan Faisal — ${topic}`;
  const detailsLines = [
    `Topic: ${topic}`,
    `Requested by: ${visitorLabel}`,
    `Scheduled slot: ${dateLabel} at ${currentSlot.label} PKT (30 min)`,
    note.trim() ? `Note: ${note.trim()}` : null,
    "Booked via hassanfaisal.com",
  ].filter(Boolean);
  const detailsText = detailsLines.join("\n");

  const datesParam = activeDay
    ? toGoogleCalendarRangePkt(activeDay.iso, currentSlot.value)
    : "";
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    summaryText,
  )}${datesParam ? `&dates=${encodeURIComponent(datesParam)}` : ""}&details=${encodeURIComponent(
    detailsText,
  )}&add=${encodeURIComponent(profile.email)}`;

  const waMessage = `Hi Hassan! I'd like to schedule a 30-min talk.\n• Topic: ${topic}\n• Name: ${visitorLabel}\n• Slot: ${dateLabel} at ${currentSlot.label} PKT${
    note.trim() ? `\n• Note: ${note.trim()}` : ""
  }`;
  const waUrl = `${profile.phoneHref}?text=${encodeURIComponent(waMessage)}`;

  const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
    summaryText,
  )}&body=${encodeURIComponent(detailsText)}`;

  return (
    <div className="mt-2.5 rounded-xl border border-orange-200/80 bg-white p-3 dark:border-orange-900/60 dark:bg-stone-950">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.64rem] font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
          <Calendar size={12} /> Schedule a 30-Min Talk
        </span>
        <span className="font-mono text-[0.58rem] text-stone-400">
          Mon–Fri 8–11 PM · Sat–Sun 1–11 PM PKT
        </span>
      </div>

      {/* Topic selector */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {MEET_TOPICS.map((t) => {
          const active = topic === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[0.62rem] transition ${
                active
                  ? "border-orange-400 bg-orange-50 font-semibold text-orange-700 dark:border-orange-500 dark:bg-orange-950/60 dark:text-orange-300"
                  : "border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Calendly-style Day Picker (next 14 days) */}
      <div className="mt-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[0.6rem] uppercase tracking-wider text-stone-400">
            Select Day
          </span>
          {activeDay && (
            <span className="font-mono text-[0.6rem] text-orange-600 dark:text-orange-400">
              {activeDay.windowLabel}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
          {days.map((day) => {
            const isSelected = activeDay?.iso === day.iso;
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => handleSelectDay(day)}
                aria-pressed={isSelected}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[0.64rem] transition ${
                  isSelected
                    ? "border-orange-400 bg-orange-50 font-semibold text-orange-700 dark:border-orange-500 dark:bg-orange-950/60 dark:text-orange-300"
                    : "border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400"
                }`}
              >
                {day.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Available 30-Min Time Slots Only */}
      {activeDay && (
        <div className="mt-2">
          <span className="font-mono text-[0.6rem] uppercase tracking-wider text-stone-400">
            Available Slots (PKT · UTC+5)
          </span>
          <div className="mt-1.5 grid max-h-28 grid-cols-3 gap-1.5 overflow-y-auto pr-0.5">
            {activeDay.slots.map((slot) => {
              const isSelected = currentSlot.value === slot.value;
              return (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => setSelectedSlot(slot.value)}
                  aria-pressed={isSelected}
                  className={`rounded-lg border px-2 py-1.5 font-mono text-[0.64rem] transition ${
                    isSelected
                      ? "border-orange-400 bg-orange-500 font-semibold text-white dark:border-orange-500 dark:bg-orange-500"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:border-orange-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 font-mono text-[0.6rem] text-stone-500 dark:text-stone-400">
            Selected:{" "}
            <span className="font-semibold text-stone-700 dark:text-stone-200">
              {dateLabel} · {currentSlot.label} PKT
            </span>
            {localHint ? ` (${localHint} your time)` : ""}
          </p>
        </div>
      )}

      {/* Optional Name + Note */}
      <div className="mt-2.5 grid gap-1.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          aria-label="Your name"
          className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[0.72rem] text-stone-800 placeholder:text-stone-400 focus:border-orange-400 focus:outline-none dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Quick note or agenda (optional)"
          aria-label="Meeting note or agenda"
          className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[0.72rem] text-stone-800 placeholder:text-stone-400 focus:border-orange-400 focus:outline-none dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
        />
      </div>

      {/* Confirmation links */}
      <div className="mt-3 flex flex-col gap-1.5">
        <a
          href={gcalUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            trackEvent("meeting_book_click", {
              channel: "google_calendar",
              topic,
              day_type: activeDay?.isWeekend ? "weekend" : "weekday",
            })
          }
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 font-display text-xs font-semibold text-white no-underline transition hover:bg-orange-600"
        >
          <CalendarPlus size={13} /> Add to Google Calendar (Invites Hassan)
        </a>
        <div className="grid grid-cols-2 gap-1.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackEvent("meeting_book_click", {
                channel: "whatsapp",
                topic,
                day_type: activeDay?.isWeekend ? "weekend" : "weekday",
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 font-mono text-[0.68rem] font-medium text-stone-700 no-underline transition hover:border-orange-300 hover:text-orange-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-orange-700 dark:hover:text-orange-400"
          >
            <FaWhatsapp size={13} /> WhatsApp
          </a>
          <a
            href={mailtoUrl}
            onClick={() =>
              trackEvent("meeting_book_click", {
                channel: "email",
                topic,
                day_type: activeDay?.isWeekend ? "weekend" : "weekday",
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 font-mono text-[0.68rem] font-medium text-stone-700 no-underline transition hover:border-orange-300 hover:text-orange-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-orange-700 dark:hover:text-orange-400"
          >
            <Mail size={12} /> Email Invite
          </a>
        </div>
      </div>
    </div>
  );
}

export default function PortfolioChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sendMessageRef = useRef<(rawText: string) => Promise<void>>(async () => {});
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    const onOpenEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ book?: boolean }>).detail;
      setOpen(true);
      if (detail?.book) {
        const last = messagesRef.current[messagesRef.current.length - 1];
        if (!(last?.role === "assistant" && last.action === "schedule")) {
          window.setTimeout(() => {
            void sendMessageRef.current("Schedule a quick meet with Hassan");
          }, 60);
        }
      }
    };
    window.addEventListener("open-talk-to-hassan", onOpenEvent);
    return () => window.removeEventListener("open-talk-to-hassan", onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    setError(null);
    setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      streaming: true,
    };

    const historyPayload = messages
      .filter((m) => m.content.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: historyPayload }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        let errText = "Unable to reach the assistant right now.";
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) errText = errJson.error;
        } catch {
          // keep default message
        }
        setError(errText);
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const chunk of events) {
          const line = chunk
            .split("\n")
            .find((l) => l.trim().startsWith("data:"));
          if (!line) continue;

          try {
            const evt = JSON.parse(line.trim().slice(5).trim()) as StreamEvent;
            if (evt.type === "meta") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        mode: evt.mode,
                        action: evt.action,
                        defaultTopic: evt.defaultTopic,
                        citations: evt.citations,
                        retrievedTitles: evt.retrievedTitles,
                      }
                    : m,
                ),
              );
            } else if (evt.type === "action") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        action: evt.action,
                        defaultTopic: evt.defaultTopic ?? m.defaultTopic,
                      }
                    : m,
                ),
              );
            } else if (evt.type === "delta") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + evt.text }
                    : m,
                ),
              );
            } else if (evt.type === "done") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, streaming: false } : m,
                ),
              );
            }
          } catch {
            // ignore malformed event
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, streaming: false } : m,
        ),
      );
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Connection interrupted. Please try again.");
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      }
    } finally {
      setSending(false);
    }
  };
  sendMessageRef.current = sendMessage;

  const resetChat = () => {
    abortRef.current?.abort();
    setSending(false);
    setError(null);
    setMessages([]);
  };

  const handleCitationClick = (citation: SourceCitation) => {
    trackEvent("chatbot_citation_click", { label: citation.label });
    if (!citation.external && citation.href.startsWith("#")) {
      if (window.innerWidth < 640) {
        setOpen(false);
      }
    }
  };

  return (
    <>
      {/* Floating launcher button */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            trackEvent("chatbot_open", { source: "floating_button" });
          }}
          aria-label="Talk to Hassan — AI Assistant and Meeting Scheduler"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-orange-400/30 bg-stone-900 px-4 py-3 font-display text-sm font-semibold text-white shadow-lg shadow-stone-900/20 transition hover:-translate-y-0.5 hover:bg-stone-800 dark:border-orange-500/30 dark:bg-orange-500 dark:text-white dark:shadow-orange-950/40 dark:hover:bg-orange-400"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75 dark:bg-white" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500 dark:bg-white" />
          </span>
          <MessageCircle size={15} aria-hidden="true" />
          <span>Talk to Hassan</span>
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <section
          role="dialog"
          aria-label="Talk to Hassan — AI Assistant"
          className="fixed bottom-3 right-3 z-50 flex h-[min(620px,calc(100dvh-1.5rem))] w-[min(420px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-900/15 dark:border-stone-800 dark:bg-stone-950 dark:shadow-black/50 sm:bottom-5 sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-4 py-3 dark:border-stone-800 dark:bg-stone-900/80">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/avatar.png"
                  alt="Hassan Faisal"
                  width={34}
                  height={34}
                  className="h-8 w-8 rounded-full border border-orange-300/80 object-cover dark:border-orange-700/80"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-stone-50 bg-emerald-500 dark:border-stone-900" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                  Talk to Hassan
                </p>
                <p className="truncate font-mono text-[0.65rem] text-stone-500 dark:text-stone-400">
                  AI Assistant · Ask or Book
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  trackEvent("meeting_scheduler_open", {
                    source: "chatbot_header",
                  });
                  void sendMessage("Schedule a quick meet with Hassan");
                }}
                disabled={sending}
                aria-label="Schedule a meet with Hassan"
                title="Schedule a meet"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2 font-mono text-[0.65rem] font-medium text-orange-700 transition hover:bg-orange-100 disabled:opacity-50 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300 dark:hover:bg-orange-950"
              >
                <Calendar size={12} />
                <span className="hidden sm:inline">Book</span>
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Reset conversation"
                  title="New chat"
                  className="grid h-8 w-8 place-items-center rounded-lg text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Talk to Hassan drawer"
                className="grid h-8 w-8 place-items-center rounded-lg text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-stone-200/90 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                  <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    Hey! I represent Hassan Faisal here — ask me who he is, how
                    he designs production AI systems, what he&apos;s shipped, or
                    schedule a quick talk with him directly.
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 font-mono text-[0.62rem] text-orange-600 dark:text-orange-400">
                    <ShieldCheck size={12} /> Grounded in Real Work · Instant
                    Meet Booking
                  </p>
                </div>

                <div>
                  <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-widest text-stone-400">
                    Try asking
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          trackEvent("chatbot_message", {
                            prompt_type: "starter",
                            label: prompt,
                          });
                          void sendMessage(prompt);
                        }}
                        className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-left text-xs font-medium text-stone-700 transition hover:border-orange-300 hover:bg-orange-50/50 hover:text-orange-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-orange-800 dark:hover:bg-orange-950/30 dark:hover:text-orange-300"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-stone-900 text-white dark:bg-orange-500 dark:text-white"
                        : "rounded-bl-sm border border-stone-200 bg-stone-50/90 text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
                    }`}
                  >
                    {msg.content ? (
                      msg.role === "assistant" ? (
                        <FormattedMessage content={msg.content} />
                      ) : (
                        <div className="whitespace-pre-line">{msg.content}</div>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] text-stone-400">
                        <Loader2 size={12} className="animate-spin" />
                        Thinking…
                      </span>
                    )}

                    {/* Inline Interactive Scheduler */}
                    {msg.role === "assistant" &&
                      !msg.streaming &&
                      msg.action === "schedule" && (
                        <ScheduleMeetCard defaultTopic={msg.defaultTopic} />
                      )}

                    {/* Source Citations */}
                    {msg.role === "assistant" &&
                      !msg.streaming &&
                      msg.citations &&
                      msg.citations.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-stone-200/80 pt-2 dark:border-stone-800">
                          <span className="font-mono text-[0.6rem] uppercase tracking-wider text-stone-400">
                            Links:
                          </span>
                          {msg.citations.map((c) => (
                            <a
                              key={`${c.id}-${c.href}`}
                              href={c.href}
                              onClick={() => handleCitationClick(c)}
                              {...(c.external
                                ? { target: "_blank", rel: "noreferrer" }
                                : {})}
                              className="inline-flex items-center gap-0.5 rounded-full border border-stone-200 bg-white px-2 py-0.5 font-mono text-[0.62rem] text-stone-600 no-underline transition hover:border-orange-300 hover:text-orange-600 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300 dark:hover:border-orange-700 dark:hover:text-orange-400"
                            >
                              {c.label}
                              <ArrowUpRight size={10} />
                            </a>
                          ))}
                        </div>
                      )}
                  </div>

                  {/* Subtle retrieval transparency line */}
                  {msg.role === "assistant" &&
                    !msg.streaming &&
                    msg.retrievedTitles &&
                    msg.retrievedTitles.length > 0 && (
                      <p className="mt-1 px-1 font-mono text-[0.6rem] text-stone-400">
                        {msg.mode === "gemini"
                          ? `Gemini · ${msg.retrievedTitles.slice(0, 2).join(" + ")}`
                          : msg.mode === "guardrail"
                            ? msg.retrievedTitles[0]
                            : `Grounded · ${msg.retrievedTitles[0]}`}
                      </p>
                    )}
                </div>
              ))
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) {
                trackEvent("chatbot_message", { prompt_type: "custom" });
              }
              void sendMessage(input);
            }}
            className="border-t border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-950"
          >
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 focus-within:border-orange-400 dark:border-stone-800 dark:bg-stone-900 dark:focus-within:border-orange-500">
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={500}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Hassan or schedule a meet…"
                aria-label="Send a message to Talk to Hassan"
                className="w-full bg-transparent py-1 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-stone-100"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-orange-500 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <ArrowUp size={14} />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[0.6rem] text-stone-400">
              <span>Ask about Hassan or book a 30-min call</span>
              {input.length > 350 && <span>{input.length}/500</span>}
            </div>
          </form>
        </section>
      )}
    </>
  );
}
