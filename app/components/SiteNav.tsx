"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { label: "Home", id: "home" },
  { label: "Projects", id: "projects" },
  { label: "Capabilities", id: "capabilities" },
  { label: "Publications", id: "publications" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(navItems[0].id);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navItems
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-stone-200 bg-white/80 py-3 shadow-sm backdrop-blur-xl dark:border-stone-800 dark:bg-stone-950/80"
          : "border-b border-transparent bg-transparent py-4"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 font-display text-base font-bold tracking-tight text-stone-900 dark:text-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/avatar.png"
            alt="Hassan Faisal"
            width={34}
            height={34}
            className="h-8 w-8 rounded-full border border-orange-300/80 object-cover shadow-sm transition group-hover:scale-105 group-hover:border-orange-500 dark:border-orange-700/80"
          />
          <span className="hidden sm:inline">Hassan Faisal</span>
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {navItems.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              data-active={active === id}
              className="nav-link"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-command-palette"))
            }
            aria-label="Open quick command menu (Ctrl+K)"
            title="Quick menu (Ctrl+K)"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50/80 px-2.5 font-mono text-[0.68rem] text-stone-500 transition hover:border-orange-300 hover:text-orange-600 dark:border-stone-800 dark:bg-stone-900/80 dark:text-stone-400 dark:hover:border-orange-700 dark:hover:text-orange-400 sm:inline-flex"
          >
            <Search size={12} />
            <kbd className="font-mono text-[0.62rem]">⌘K</kbd>
          </button>
          <ThemeToggle />
          <a
            href="#contact"
            className="hidden rounded-full bg-stone-900 px-4 py-2 font-mono text-xs font-medium text-white transition hover:bg-stone-800 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200 sm:inline-flex"
          >
            Get in touch
          </a>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-400 lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-stone-100 bg-white/95 backdrop-blur-xl transition-[max-height] duration-300 dark:border-stone-800 dark:bg-stone-950/95 lg:hidden ${
          open ? "max-h-[32rem]" : "max-h-0 border-t-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-5 py-4">
          {navItems.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 font-mono text-sm text-stone-600 transition hover:bg-stone-50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
            >
              {label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-2 w-full rounded-full bg-stone-900 px-4 py-2.5 text-center font-mono text-xs font-medium text-white dark:bg-white dark:text-stone-900"
          >
            Get in touch
          </a>
        </div>
      </div>
      {/* Subtle scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-[width] duration-100 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}
