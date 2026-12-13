"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import { trackEvent } from "../lib/analytics";

export type ProjectScreenshot = {
  src: string;
  alt: string;
  caption: string;
};

export default function ProjectGallery({
  screenshots,
  projectTitle,
}: {
  screenshots: ProjectScreenshot[];
  projectTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowRight") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx + 1) % screenshots.length,
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((idx) =>
          idx === null
            ? null
            : (idx - 1 + screenshots.length) % screenshots.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, screenshots.length]);

  if (!screenshots.length) return null;

  const active = activeIndex !== null ? screenshots[activeIndex] : null;

  return (
    <div className="mt-6">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-widest text-stone-400">
          <Images size={12} className="text-orange-500" />
          Live UI Previews
        </span>
        <span className="font-mono text-[0.65rem] text-stone-400">
          Click any screenshot to inspect full-size
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {screenshots.map((shot, idx) => (
          <button
            key={shot.src}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              trackEvent("gallery_lightbox_open", {
                project: projectTitle,
                slide: shot.caption,
              });
            }}
            aria-label={`Inspect ${projectTitle} screenshot: ${shot.caption}`}
            className="group overflow-hidden rounded-xl border border-stone-200 bg-stone-50 text-left transition hover:border-orange-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-950 dark:hover:border-orange-700"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.src}
                alt={shot.alt}
                loading="lazy"
                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-stone-900/75 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                <Expand size={13} />
              </span>
            </div>
            <p className="truncate px-3 py-2 font-mono text-[0.68rem] text-stone-600 group-hover:text-orange-600 dark:text-stone-400 dark:group-hover:text-orange-400">
              {shot.caption}
            </p>
          </button>
        ))}
      </div>

      {/* Click-to-zoom Lightbox */}
      {active && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} screenshot viewer`}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-stone-950/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-stone-700 bg-stone-900 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-stone-800 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-white">
                  {active.caption}
                </p>
                <p className="font-mono text-[0.68rem] text-stone-400">
                  {projectTitle} · {activeIndex + 1} / {screenshots.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close screenshot viewer"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-stone-950 p-2 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.src}
                alt={active.alt}
                className="max-h-[72vh] w-auto rounded-lg object-contain"
              />

              {screenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + screenshots.length) %
                          screenshots.length,
                      )
                    }
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-stone-700 bg-stone-900/90 text-white transition hover:border-orange-500 hover:text-orange-400"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % screenshots.length)
                    }
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-stone-700 bg-stone-900/90 text-white transition hover:border-orange-500 hover:text-orange-400"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
