"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw, Wifi, WifiOff, ArrowDown } from "lucide-react";
import { trailMind } from "@/lib/content";

type NodeState = "idle" | "active" | "done";

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

const flow = trailMind.flow;
const SYNC_INDEX = flow.findIndex((s) => s.zone === "boundary");

function Node({
  index,
  state,
  focused,
  badge,
  onPick,
}: {
  index: number;
  state: NodeState;
  focused: boolean;
  badge?: number;
  onPick: (i: number) => void;
}) {
  const stage = flow[index];
  return (
    <button
      onClick={() => onPick(index)}
      aria-current={focused ? "step" : undefined}
      className={`w-full flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
        state === "active"
          ? "border-accent bg-accent/10"
          : state === "done"
          ? "border-risk-low/40 bg-risk-low/[0.06]"
          : "border-border bg-background/40 hover:border-accent/40"
      }`}
    >
      <span
        className={`relative flex size-5 shrink-0 items-center justify-center rounded-full border font-mono-tag text-[10px] ${
          state === "active"
            ? "border-accent text-accent"
            : state === "done"
            ? "border-risk-low/50 text-risk-low"
            : "border-border text-muted/50"
        }`}
      >
        {state === "active" && (
          <span className="absolute inset-0 rounded-full bg-accent/30 animate-ping" aria-hidden />
        )}
        <span className="relative">{state === "done" ? "✓" : index + 1}</span>
      </span>
      <span
        className={`font-mono-tag text-[12px] leading-tight ${
          focused || state !== "idle" ? "text-foreground" : "text-muted"
        }`}
      >
        {stage.label}
      </span>
      {badge !== undefined && badge > 0 && (
        <span className="ml-auto font-mono-tag text-[10px] px-1.5 py-0.5 rounded-full border border-accent/40 text-accent bg-accent/10">
          {badge} queued
        </span>
      )}
    </button>
  );
}

export function TrailMindFlow() {
  const [states, setStates] = useState<NodeState[]>(flow.map(() => "idle"));
  const [focus, setFocus] = useState(0);
  const [online, setOnline] = useState(false);
  const [queue, setQueue] = useState(0);
  const [running, setRunning] = useState(false);
  const runId = useRef(0);

  const offlineNodes = flow.map((s, i) => ({ s, i })).filter((n) => n.s.zone === "offline");
  const onlineNodes = flow.map((s, i) => ({ s, i })).filter((n) => n.s.zone === "online");

  async function run() {
    const id = ++runId.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRunning(true);
    setStates(flow.map(() => "idle"));
    setFocus(0);
    setOnline(false);
    setQueue(0);

    const guard = () => runId.current === id;
    const mark = (i: number, st: NodeState) =>
      setStates((prev) => prev.map((s, idx) => (idx === i ? st : s)));

    if (reduced) {
      setStates(flow.map(() => "done"));
      setOnline(true);
      setQueue(0);
      setFocus(flow.length - 1);
      setRunning(false);
      return;
    }

    // Offline: capture + queue
    for (const { i } of offlineNodes) {
      if (!guard()) return;
      setFocus(i);
      mark(i, "active");
      if (flow[i].key === "capture") {
        for (let q = 1; q <= 3; q++) {
          if (!guard()) return;
          setQueue(q);
          await sleep(260);
        }
      } else {
        await sleep(620);
      }
      if (!guard()) return;
      mark(i, "done");
      await sleep(140);
    }

    // Sync boundary: go online, drain queue
    if (!guard()) return;
    setFocus(SYNC_INDEX);
    mark(SYNC_INDEX, "active");
    setOnline(true);
    for (let q = 3; q >= 0; q--) {
      if (!guard()) return;
      setQueue(q);
      await sleep(200);
    }
    if (!guard()) return;
    mark(SYNC_INDEX, "done");
    await sleep(140);

    // Online processing
    for (const { i } of onlineNodes) {
      if (!guard()) return;
      setFocus(i);
      mark(i, "active");
      await sleep(640);
      if (!guard()) return;
      mark(i, "done");
      await sleep(120);
    }
    if (!guard()) return;
    setRunning(false);
  }

  function reset() {
    runId.current++;
    setRunning(false);
    setStates(flow.map(() => "idle"));
    setFocus(0);
    setOnline(false);
    setQueue(0);
  }

  function pick(i: number) {
    if (running) return;
    setFocus(i);
    setOnline(flow[i].zone !== "offline");
    setStates(flow.map((_, idx) => (idx < i ? "done" : idx === i ? "active" : "idle")));
  }

  const active = flow[focus];

  return (
    <div className="rounded-xl border border-border bg-panel-2 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background/40">
        <span className="size-2.5 rounded-full bg-risk-high/70" />
        <span className="size-2.5 rounded-full bg-risk-medium/70" />
        <span className="size-2.5 rounded-full bg-risk-low/70" />
        <span className="ml-2 font-mono-tag text-[11px] text-muted">field-sync</span>
        <span
          className={`ml-auto font-mono-tag text-[10px] flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-colors ${
            online
              ? "border-risk-low/40 text-risk-low bg-risk-low/10"
              : "border-risk-medium/40 text-risk-medium bg-risk-medium/10"
          }`}
        >
          {online ? <Wifi size={11} /> : <WifiOff size={11} />}
          {online ? "online" : "offline"}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 mb-5">
          <button
            onClick={run}
            disabled={running}
            className="font-mono-tag text-[11px] px-2.5 py-1 rounded-md border border-accent text-accent hover:bg-accent hover:text-accent-fg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
          >
            <Play size={11} />
            {running ? "syncing…" : "capture & sync"}
          </button>
          <button
            onClick={reset}
            aria-label="Reset"
            className="font-mono-tag text-[11px] p-1.5 rounded-md border border-border text-muted hover:text-foreground hover:border-accent/50 transition-colors cursor-pointer"
          >
            <RotateCcw size={11} />
          </button>
        </div>

        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-stretch">
          {/* On device — offline */}
          <div className="rounded-lg border border-dashed border-border p-3">
            <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2.5">
              On device
            </p>
            <div className="space-y-2">
              {offlineNodes.map(({ i }) => (
                <Node
                  key={flow[i].key}
                  index={i}
                  state={states[i]}
                  focused={focus === i}
                  badge={flow[i].key === "queue" ? queue : undefined}
                  onPick={pick}
                />
              ))}
            </div>
          </div>

          {/* Sync boundary */}
          <button
            onClick={() => pick(SYNC_INDEX)}
            className="flex md:flex-col items-center justify-center gap-2 cursor-pointer group"
            aria-label={flow[SYNC_INDEX].label}
            aria-current={focus === SYNC_INDEX ? "step" : undefined}
          >
            <span
              className={`flex size-8 items-center justify-center rounded-full border transition-colors ${
                states[SYNC_INDEX] === "active"
                  ? "border-accent text-accent bg-accent/10"
                  : states[SYNC_INDEX] === "done"
                  ? "border-risk-low/50 text-risk-low bg-risk-low/10"
                  : "border-border text-muted/50 group-hover:border-accent/40"
              }`}
            >
              <ArrowDown size={14} className="md:-rotate-90" />
            </span>
            <span className="font-mono-tag text-[10px] text-muted">sync</span>
          </button>

          {/* Backend — online */}
          <div className="rounded-lg border border-border p-3">
            <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2.5">
              Backend
            </p>
            <div className="space-y-2">
              {onlineNodes.map(({ i }) => (
                <Node
                  key={flow[i].key}
                  index={i}
                  state={states[i]}
                  focused={focus === i}
                  onPick={pick}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-border bg-background/40 p-4">
          <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2">
            {active.zone === "offline" ? "On device · offline" : active.zone === "boundary" ? "Sync" : "Backend · online"}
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
        </div>
      </div>
    </div>
  );
}
