"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  ScrollText,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { SiOrcid } from "react-icons/si";

import Reveal from "./Reveal";
import { trackEvent } from "../lib/analytics";
import { documents, GITHUB_URL, ORCID_URL, profile } from "../lib/profile";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      trackEvent("email_copy", { location: "contact" });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-secure context; fallback silently
    }
  };

  const openScheduleModal = () => {
    trackEvent("chatbot_open", { source: "contact_cta", book: true });
    window.dispatchEvent(
      new CustomEvent("open-talk-to-hassan", { detail: { book: true } }),
    );
  };

  const trackChannelClick = (label: string) => {
    const channel = label.toLowerCase();
    if (channel === "resume") {
      trackEvent("resume_click", { location: "contact" });
    } else {
      trackEvent("contact_link_click", { channel, location: "contact" });
    }
  };

  const channels = [
    {
      href: `mailto:${profile.email}`,
      icon: <Mail size={20} />,
      label: "Email",
      value: profile.email,
      external: false,
      copyable: true,
    },
    {
      href: GITHUB_URL,
      icon: <Github size={20} />,
      label: "GitHub",
      value: "Code & projects",
      external: true,
      copyable: false,
    },
    {
      href: ORCID_URL,
      icon: <SiOrcid size={20} />,
      label: "ORCID",
      value: "Research record",
      external: true,
      copyable: false,
    },
    {
      href: profile.linkedin,
      icon: <Linkedin size={20} />,
      label: "LinkedIn",
      value: "Let's connect",
      external: true,
      copyable: false,
    },
    {
      href: profile.phoneHref,
      icon: <FaWhatsapp size={20} />,
      label: "WhatsApp",
      value: profile.phone,
      external: true,
      copyable: false,
    },
    {
      href: documents.resume.href,
      icon: <ScrollText size={20} />,
      label: "Resume",
      value: "Download PDF",
      external: true,
      copyable: false,
    },
  ];

  return (
    <section id="contact" className="relative px-5 py-20 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,rgba(249,115,22,0.04),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,rgba(249,115,22,0.08),transparent)]" />

      <div className="relative mx-auto max-w-6xl text-center">
        <Reveal>
          <p className="section-label justify-center">Contact</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">
            Let&apos;s build something{" "}
            <span className="text-gradient">together.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-stone-500 dark:text-stone-400">
            Open to AI engineering roles, contract work, research
            collaborations, and graduate opportunities.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openScheduleModal}
              className="btn-primary"
            >
              <Calendar size={15} /> Schedule a 30-min call
            </button>
          </div>
        </Reveal>

        <div className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map(
            ({ href, icon, label, value, external, copyable }, i) => (
              <Reveal key={label} delay={i * 60}>
                <div className="card group flex items-center gap-3 p-5 text-left">
                  <a
                    href={href}
                    onClick={() => trackChannelClick(label)}
                    {...(external
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                    className="flex min-w-0 flex-1 items-center gap-4 no-underline"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600 transition group-hover:bg-orange-100 dark:bg-orange-950/50 dark:text-orange-400 dark:group-hover:bg-orange-950">
                      {icon}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-stone-800 dark:text-stone-200">
                        {label}
                      </p>
                      <p className="truncate text-xs text-stone-400">{value}</p>
                    </div>
                  </a>

                  {copyable ? (
                    <button
                      type="button"
                      onClick={(e) => void handleCopyEmail(e)}
                      aria-label={
                        copied
                          ? "Email copied to clipboard"
                          : `Copy ${profile.email} to clipboard`
                      }
                      title={copied ? "Copied!" : "Copy email"}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[0.65rem] transition ${
                        copied
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-stone-200 bg-stone-50 text-stone-500 hover:border-orange-300 hover:text-orange-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-400 dark:hover:border-orange-700 dark:hover:text-orange-400"
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check size={12} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> Copy
                        </>
                      )}
                    </button>
                  ) : (
                    <a
                      href={href}
                      onClick={() => trackChannelClick(label)}
                      {...(external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      aria-label={`Open ${label}`}
                      className="shrink-0 text-stone-300 transition group-hover:text-orange-500 dark:text-stone-600"
                    >
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </Reveal>
            ),
          )}
        </div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-stone-200 pt-6 text-xs text-stone-400 dark:border-stone-800 sm:flex-row">
          <span className="font-mono">
            {profile.name} — {profile.role}
          </span>
          <span className="font-mono">{profile.location} · © 2026</span>
        </footer>
      </div>
    </section>
  );
}
