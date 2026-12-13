"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  ShieldCheck,
  Terminal,
} from "lucide-react";

import {
  projectBlueprints,
  type ArchitectureNode,
  type ProjectBlueprint,
} from "../lib/architectures";
import { trackEvent } from "../lib/analytics";

type ProjectArchitectureProps = {
  id: ProjectBlueprint["id"];
  defaultOpen?: boolean;
};

export default function ProjectArchitecture({
  id,
  defaultOpen = false,
}: ProjectArchitectureProps) {
  const blueprint = projectBlueprints[id];
  const allNodes = blueprint.stages.flatMap((s) => s.nodes);
  const [open, setOpen] = useState(defaultOpen);
  const [selectedId, setSelectedId] = useState<string>(allNodes[0].id);

  const selected: ArchitectureNode =
    allNodes.find((n) => n.id === selectedId) ?? allNodes[0];

  return (
    <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50/70 dark:border-stone-800 dark:bg-stone-950/60">
      {/* Header / Toggle */}
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          trackEvent("architecture_toggle", { project: id, open: next });
        }}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-stone-100/70 dark:hover:bg-stone-900/60"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
            <Layers size={14} />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              System Architecture
            </p>
            <p className="truncate font-mono text-xs text-stone-500 dark:text-stone-400">
              {blueprint.codename}
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 font-mono text-[0.7rem] font-medium text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
          {open ? (
            <>
              Hide blueprint <ChevronUp size={13} />
            </>
          ) : (
            <>
              Inspect architecture <ChevronDown size={13} />
            </>
          )}
        </span>
      </button>

      {open && (
        <div className="border-t border-stone-200 p-4 dark:border-stone-800 sm:p-5">
          {/* Summary + Real Metrics Strip */}
          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            {blueprint.summary}
          </p>

          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {blueprint.metrics.map(({ label, value }) => (
              <div
                key={label}
                className="rounded-lg border border-stone-200/80 bg-white px-3 py-2 dark:border-stone-800 dark:bg-stone-900/80"
              >
                <p className="font-mono text-[0.6rem] uppercase tracking-wider text-stone-400">
                  {label}
                </p>
                <p className="mt-0.5 font-mono text-[0.72rem] font-semibold text-stone-800 dark:text-stone-200">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Layered Pipeline Grid */}
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[0.65rem] uppercase tracking-widest text-stone-400">
                Execution Pipeline
              </span>
              <span className="font-mono text-[0.65rem] text-stone-400">
                Click any component to inspect internals &amp; guardrails
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {blueprint.stages.map((stage, stageIdx) => (
                <div
                  key={stage.step}
                  className="relative flex flex-col rounded-xl border border-stone-200/90 bg-white/80 p-3 dark:border-stone-800 dark:bg-stone-900/50"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-widest text-stone-400">
                      <span className="text-orange-500">{stage.step}</span> ·{" "}
                      {stage.name}
                    </span>
                    {stageIdx < blueprint.stages.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="hidden font-mono text-xs text-stone-300 dark:text-stone-600 md:inline"
                      >
                        →
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    {stage.nodes.map((node) => {
                      const isActive = node.id === selected.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => {
                            setSelectedId(node.id);
                            trackEvent("architecture_inspect", {
                              project: id,
                              node: node.label,
                            });
                          }}
                          aria-pressed={isActive}
                          className={`group flex flex-col rounded-lg border p-2.5 text-left transition ${
                            isActive
                              ? "border-orange-400 bg-orange-50/90 shadow-sm dark:border-orange-500 dark:bg-orange-950/40"
                              : node.accent
                                ? "border-orange-200/80 bg-orange-50/30 hover:border-orange-300 dark:border-orange-900/60 dark:bg-orange-950/15 dark:hover:border-orange-700"
                                : "border-stone-200 bg-stone-50/70 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-950/60 dark:hover:border-stone-700"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`font-mono text-xs font-semibold ${
                                isActive
                                  ? "text-orange-700 dark:text-orange-300"
                                  : "text-stone-800 dark:text-stone-100"
                              }`}
                            >
                              {node.label}
                            </span>
                            {node.badge && (
                              <span className="shrink-0 rounded bg-orange-500/10 px-1.5 py-0.5 font-mono text-[0.6rem] font-medium text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                                {node.badge}
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 font-mono text-[0.68rem] text-stone-500 dark:text-stone-400">
                            {node.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Component Inspector */}
          <div className="mt-3.5 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2.5 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-orange-500" />
                <span className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                  {selected.label}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[0.68rem] text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                <Terminal size={11} className="text-orange-500" />
                {selected.modulePath}
              </span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-widest text-stone-400">
                  How It Works
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  {selected.mechanism}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 font-mono text-[0.62rem] font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  <ShieldCheck size={12} /> Safety &amp; Failure Boundary
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  {selected.guardrail}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-[0.64rem] text-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
