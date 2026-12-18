"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Calendar,
  Check,
  Copy,
  FileText,
  Github,
  Layers,
  Linkedin,
  Mail,
  MessageCircle,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { documents, GITHUB_URL, profile } from "../lib/profile";
import { trackEvent } from "../lib/analytics";

type CommandItem = {
  id: string;
  group: "Actions" | "Sections" | "Links";
  label: string;
  hint: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
};

export default function CommandPalette() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedToast, setCopiedToast] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) trackEvent("command_palette_open", { trigger: "shortcut" });
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      setOpen(true);
      trackEvent("command_palette_open", { trigger: "navbar_button" });
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIdx(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  const jumpTo = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = `#${id}`;
    }
  };

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "book-call",
        group: "Actions",
        label: "Schedule a 30-min call with Hassan",
        hint: "PKT availability",
        keywords: "book meeting call calendly schedule slot talk",
        icon: <Calendar size={15} className="text-orange-500" />,
        run: () => {
          setOpen(false);
          window.dispatchEvent(
            new CustomEvent("open-talk-to-hassan", { detail: { book: true } }),
          );
        },
      },
      {
        id: "ask-ai",
        group: "Actions",
        label: "Talk to Hassan (AI Assistant)",
        hint: "Ask about projects",
        keywords: "chat bot ai assistant ask questions",
        icon: <MessageCircle size={15} className="text-orange-500" />,
        run: () => {
          setOpen(false);
          window.dispatchEvent(
            new CustomEvent("open-talk-to-hassan", { detail: { book: false } }),
          );
        },
      },
      {
        id: "live-demo",
        group: "Actions",
        label: "Open Multi-Agent Support Live Demo",
        hint: "vercel.app",
        keywords: "demo multi agent langgraph rag live app try",
        icon: <Sparkles size={15} className="text-orange-500" />,
        run: () => {
          setOpen(false);
          window.open(
            "https://multi-agent-support-system.vercel.app",
            "_blank",
            "noopener,noreferrer",
          );
        },
      },
      {
        id: "download-resume",
        group: "Actions",
        label: "Download Resume PDF",
        hint: "PDF",
        keywords: "cv resume pdf hire download",
        icon: <FileText size={15} />,
        run: () => {
          setOpen(false);
          trackEvent("resume_click", { location: "command_palette" });
          window.open(documents.resume.href, "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "copy-email",
        group: "Actions",
        label: `Copy email (${profile.email})`,
        hint: "Clipboard",
        keywords: "email copy contact mail address",
        icon: <Copy size={15} />,
        run: () => {
          setOpen(false);
          void navigator.clipboard?.writeText(profile.email);
          trackEvent("email_copy", { location: "command_palette" });
          setCopiedToast(true);
          window.setTimeout(() => setCopiedToast(false), 2200);
        },
      },
      {
        id: "toggle-theme",
        group: "Actions",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        hint: "Theme",
        keywords: "theme dark light mode appearance color",
        icon: theme === "dark" ? <Sun size={15} /> : <Moon size={15} />,
        run: () => {
          toggle();
          setOpen(false);
        },
      },
      {
        id: "sec-projects",
        group: "Sections",
        label: "Jump to Projects & Architecture",
        hint: "#projects",
        keywords: "projects work multi agent whatsapp langgraph rag",
        icon: <Layers size={15} />,
        run: () => jumpTo("projects"),
      },
      {
        id: "sec-publications",
        group: "Sections",
        label: "Jump to Research Publications",
        hint: "#publications",
        keywords: "papers research scholar icngc asthma churn",
        icon: <FileText size={15} />,
        run: () => jumpTo("publications"),
      },
      {
        id: "sec-experience",
        group: "Sections",
        label: "Jump to Experience, Award & Education",
        hint: "#experience",
        keywords: "experience job award comeback pakistan education degree",
        icon: <BriefcaseBusiness size={15} />,
        run: () => jumpTo("experience"),
      },
      {
        id: "sec-contact",
        group: "Sections",
        label: "Jump to Contact",
        hint: "#contact",
        keywords: "contact email whatsapp linkedin",
        icon: <Mail size={15} />,
        run: () => jumpTo("contact"),
      },
      {
        id: "link-github",
        group: "Links",
        label: "GitHub Profile",
        hint: "@Hassan-Faisal",
        keywords: "github code repos open source",
        icon: <Github size={15} />,
        run: () => {
          setOpen(false);
          window.open(GITHUB_URL, "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "link-linkedin",
        group: "Links",
        label: "LinkedIn Profile",
        hint: "Connect",
        keywords: "linkedin profile connect network",
        icon: <Linkedin size={15} />,
        run: () => {
          setOpen(false);
          window.open(profile.linkedin, "_blank", "noopener,noreferrer");
        },
      },
    ],
    [theme, toggle],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const executeItem = (item: CommandItem) => {
    trackEvent("command_palette_select", { item_id: item.id });
    item.run();
  };

  return (
    <>
      {copiedToast && (
        <div
          role="status"
          className="fixed bottom-20 right-5 z-[75] inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-2 font-mono text-xs font-medium text-emerald-800 shadow-lg dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
        >
          <Check size={13} /> Copied {profile.email}
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick command menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-stone-950/60 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-950"
          >
            {/* Search input */}
            <div className="flex items-center gap-2.5 border-b border-stone-200 px-4 py-3 dark:border-stone-800">
              <Search size={16} className="shrink-0 text-stone-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIdx((i) =>
                      filtered.length ? (i + 1) % filtered.length : 0,
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIdx((i) =>
                      filtered.length
                        ? (i - 1 + filtered.length) % filtered.length
                        : 0,
                    );
                  } else if (e.key === "Enter" && filtered[activeIdx]) {
                    e.preventDefault();
                    executeItem(filtered[activeIdx]);
                  }
                }}
                placeholder="Type a command or search sections…"
                aria-label="Search commands"
                className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-stone-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command menu"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-900 dark:hover:text-stone-200"
              >
                <X size={15} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[56vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center font-mono text-xs text-stone-400">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                (["Actions", "Sections", "Links"] as const).map((group) => {
                  const groupItems = filtered.filter((i) => i.group === group);
                  if (!groupItems.length) return null;
                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <p className="px-3 py-1.5 font-mono text-[0.62rem] font-semibold uppercase tracking-widest text-stone-400">
                        {group}
                      </p>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          const flatIndex = filtered.indexOf(item);
                          const isSelected = flatIndex === activeIdx;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIdx(flatIndex)}
                              onClick={() => executeItem(item)}
                              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                                isSelected
                                  ? "bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300"
                                  : "text-stone-700 hover:bg-stone-50 dark:text-stone-300 dark:hover:bg-stone-900"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className="shrink-0 text-stone-400">
                                  {item.icon}
                                </span>
                                <span className="truncate font-medium">
                                  {item.label}
                                </span>
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[0.65rem] text-stone-400">
                                {item.hint}
                                {item.group === "Links" && (
                                  <ArrowUpRight size={11} />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50/70 px-4 py-2 font-mono text-[0.62rem] text-stone-400 dark:border-stone-800 dark:bg-stone-900/60">
              <span>↑↓ Navigate · ↵ Select</span>
              <span>ESC to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
