"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import {
  SUGGESTED_PROMPTS,
  type SourceCitation,
} from "../lib/chatbot-kb";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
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
      citations: SourceCitation[];
      retrievedTitles: string[];
    }
  | { type: "delta"; text: string }
  | { type: "done" };

export default function PortfolioChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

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
                        citations: evt.citations,
                        retrievedTitles: evt.retrievedTitles,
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

  const resetChat = () => {
    abortRef.current?.abort();
    setSending(false);
    setError(null);
    setMessages([]);
  };

  const handleCitationClick = (citation: SourceCitation) => {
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
          onClick={() => setOpen(true)}
          aria-label="Open Hassan's AI Portfolio Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-orange-400/30 bg-stone-900 px-4 py-3 font-display text-sm font-semibold text-white shadow-lg shadow-stone-900/20 transition hover:-translate-y-0.5 hover:bg-stone-800 dark:border-orange-500/30 dark:bg-orange-500 dark:text-white dark:shadow-orange-950/40 dark:hover:bg-orange-400"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75 dark:bg-white" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500 dark:bg-white" />
          </span>
          <Sparkles size={15} aria-hidden="true" />
          <span>Ask AI</span>
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <section
          role="dialog"
          aria-label="Hassan Faisal AI Portfolio Assistant"
          className="fixed bottom-3 right-3 z-50 flex h-[min(600px,calc(100dvh-1.5rem))] w-[min(410px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-900/15 dark:border-stone-800 dark:bg-stone-950 dark:shadow-black/50 sm:bottom-5 sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/90 px-4 py-3 dark:border-stone-800 dark:bg-stone-900/80">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-orange-500 font-display text-xs font-bold text-white">
                HF
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                  Ask Hassan&apos;s AI
                </p>
                <p className="truncate font-mono text-[0.65rem] text-stone-500 dark:text-stone-400">
                  Grounded RAG · Projects &amp; Research
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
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
                aria-label="Close AI assistant"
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
                    Hi! I&apos;m grounded strictly in Hassan&apos;s real
                    portfolio, GitHub architectures, ICNGC 2025 papers, and
                    resume. Ask anything about his work or hiring availability.
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 font-mono text-[0.62rem] text-orange-600 dark:text-orange-400">
                    <ShieldCheck size={12} /> Guardrailed · Source-Cited · Zero
                    Fabrication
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
                        onClick={() => void sendMessage(prompt)}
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
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-stone-900 text-white dark:bg-orange-500 dark:text-white"
                        : "rounded-bl-sm border border-stone-200 bg-stone-50/90 text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
                    }`}
                  >
                    {msg.content ? (
                      <div className="whitespace-pre-line">{msg.content}</div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] text-stone-400">
                        <Loader2 size={12} className="animate-spin" />
                        Retrieving context…
                      </span>
                    )}

                    {/* Source Citations */}
                    {msg.role === "assistant" &&
                      !msg.streaming &&
                      msg.citations &&
                      msg.citations.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-stone-200/80 pt-2 dark:border-stone-800">
                          <span className="font-mono text-[0.6rem] uppercase tracking-wider text-stone-400">
                            Sources:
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
                            : `Grounded KB · ${msg.retrievedTitles[0]}`}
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
                placeholder="Ask about projects, RAG, papers, hiring…"
                aria-label="Ask Hassan's AI assistant a question"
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
              <span>Grounded in Hassan&apos;s portfolio &amp; repos</span>
              {input.length > 350 && <span>{input.length}/500</span>}
            </div>
          </form>
        </section>
      )}
    </>
  );
}
