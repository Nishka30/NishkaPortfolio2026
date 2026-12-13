"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { callScheduler } from "@/lib/content";

type NodeState = "idle" | "active" | "done";

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

const stages = callScheduler.lifecycle;

export function CallLifecycle() {
  const [states, setStates] = useState<NodeState[]>(stages.map(() => "idle"));
  const [focus, setFocus] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const runId = useRef(0);

  async function run() {
    const id = ++runId.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRunning(true);
    setFinished(false);
    setStates(stages.map(() => "idle"));
    setFocus(0);

    if (reduced) {
      setStates(stages.map(() => "done"));
      setFocus(stages.length - 1);
      setRunning(false);
      setFinished(true);
      return;
    }

    for (let i = 0; i < stages.length; i++) {
      if (runId.current !== id) return;
      setFocus(i);
      setStates((prev) => prev.map((s, idx) => (idx === i ? "active" : s)));
      await sleep(640);
      if (runId.current !== id) return;
      setStates((prev) => prev.map((s, idx) => (idx === i ? "done" : s)));
      await sleep(120);
    }
    if (runId.current !== id) return;
    setRunning(false);
    setFinished(true);
  }

  function reset() {
    runId.current++;
    setRunning(false);
    setFinished(false);
    setStates(stages.map(() => "idle"));
    setFocus(0);
  }

  function pick(i: number) {
    if (running) return;
    setFocus(i);
    setStates(stages.map((_, idx) => (idx < i ? "done" : idx === i ? "active" : "idle")));
  }

  const active = stages[focus];

  return (
    <div className="rounded-xl border border-border bg-panel-2 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background/40">
        <span className="size-2.5 rounded-full bg-risk-high/70" />
        <span className="size-2.5 rounded-full bg-risk-medium/70" />
        <span className="size-2.5 rounded-full bg-risk-low/70" />
        <span className="ml-2 font-mono-tag text-[11px] text-muted">call-lifecycle</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={run}
            disabled={running}
            className="font-mono-tag text-[11px] px-2.5 py-1 rounded-md border border-accent text-accent hover:bg-accent hover:text-accent-fg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
          >
            <Play size={11} />
            {running ? "running…" : "run call"}
          </button>
          <button
            onClick={reset}
            aria-label="Reset"
            className="font-mono-tag text-[11px] p-1.5 rounded-md border border-border text-muted hover:text-foreground hover:border-accent/50 transition-colors cursor-pointer"
          >
            <RotateCcw size={11} />
          </button>
        </div>
      </div>

      <div className="p-5 grid md:grid-cols-[1fr_0.9fr] gap-5">
        {/* Vertical stepper */}
        <ol className="relative">
          {stages.map((stage, i) => {
            const state = states[i];
            const last = i === stages.length - 1;
            return (
              <li key={stage.key} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && (
                  <span
                    aria-hidden
                    className={`absolute left-[11px] top-6 bottom-0 w-px ${
                      states[i + 1] === "idle" && state !== "done" ? "bg-border" : "bg-accent/40"
                    }`}
                  />
                )}
                <button
                  onClick={() => pick(i)}
                  aria-current={focus === i ? "step" : undefined}
                  className="flex items-start gap-3 text-left cursor-pointer group"
                >
                  <span
                    className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border font-mono-tag text-[10px] transition-colors ${
                      state === "active"
                        ? "border-accent text-accent bg-accent/15"
                        : state === "done"
                        ? "border-risk-low/50 text-risk-low bg-risk-low/10"
                        : "border-border text-muted/50"
                    }`}
                  >
                    {state === "active" && (
                      <span className="absolute inset-0 rounded-full bg-accent/30 animate-ping" aria-hidden />
                    )}
                    <span className="relative">{state === "done" ? "✓" : i + 1}</span>
                  </span>
                  <span
                    className={`font-mono-tag text-[13px] pt-0.5 transition-colors ${
                      focus === i ? "text-foreground" : "text-muted group-hover:text-foreground"
                    }`}
                  >
                    {stage.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Detail console */}
        <div className="rounded-lg border border-border bg-background/40 p-4 self-start">
          <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2">
            Stage {focus + 1} / {stages.length}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={active.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="font-display font-semibold">{active.label}</p>
              <p className="mt-1.5 text-sm text-muted leading-relaxed">{active.detail}</p>
            </motion.div>
          </AnimatePresence>
          {finished && (
            <p className="mt-3 font-mono-tag text-[11px] text-risk-low">
              ✓ appointment booked — lead reconciled to CRM
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
