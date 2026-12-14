"use client";

// Headless engine for the SystemTrace primitive.
//
// Owns the one genuinely tricky, repeated piece of every interactive case
// study on this site: a cancellable, reduced-motion-aware async state machine
// that walks a request/data flow stage by stage. Layouts (vertical lifecycle,
// two-zone sync flow, scenario grid) compose this hook with the shared atoms;
// the hook never renders anything.

import { useCallback, useRef, useState } from "react";

export type StageState = "idle" | "active" | "passed" | "failed";

export type TraceRun = {
  /** Last stage index to reach, inclusive. Defaults to the final stage. */
  stopAt?: number;
  /** Index that settles as "failed" instead of "passed". Default: none. */
  failAt?: number;
  /** Per-stage dwell (ms) for this run. Overrides the hook default. */
  stepMs?: number;
  /**
   * Side-effect run while a stage is active, in place of the default dwell.
   * Lets a layout animate its own extra state (e.g. an offline queue filling)
   * inside the step. Must poll `isCancelled()` and bail out when it returns true.
   */
  onStageActive?: (index: number, isCancelled: () => boolean) => void | Promise<void>;
  /** Resting state applied in reduced-motion mode (e.g. flip "online", drain a queue). */
  onSettle?: () => void;
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useSystemTrace(
  count: number,
  { stepMs = 620, settleMs = 120 }: { stepMs?: number; settleMs?: number } = {}
) {
  const makeIdle = useCallback(
    () => Array.from({ length: count }, () => "idle" as StageState),
    [count]
  );

  const [states, setStates] = useState<StageState[]>(makeIdle);
  const [focus, setFocus] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const runId = useRef(0);

  const reset = useCallback(() => {
    runId.current++;
    setRunning(false);
    setFinished(false);
    setActiveKey(null);
    setStates(makeIdle());
    setFocus(0);
  }, [makeIdle]);

  const run = useCallback(
    async (key: string, options: TraceRun = {}) => {
      const id = ++runId.current;
      const cancelled = () => runId.current !== id;
      const stop = options.stopAt ?? count - 1;
      const failAt = options.failAt ?? -1;
      const dwell = options.stepMs ?? stepMs;

      setRunning(true);
      setFinished(false);
      setActiveKey(key);
      setStates(makeIdle());
      setFocus(0);

      // Reduced motion: skip the animation, snap to the resting outcome.
      if (prefersReducedMotion()) {
        setStates(
          Array.from({ length: count }, (_, i): StageState =>
            i > stop ? "idle" : i === failAt ? "failed" : "passed"
          )
        );
        setFocus(stop);
        options.onSettle?.();
        setRunning(false);
        setFinished(true);
        return;
      }

      for (let i = 0; i <= stop; i++) {
        if (cancelled()) return;
        setFocus(i);
        setStates((prev) => prev.map((s, idx) => (idx === i ? "active" : s)));

        if (options.onStageActive) {
          await options.onStageActive(i, cancelled);
        } else {
          await sleep(dwell);
        }
        if (cancelled()) return;

        const settled: StageState = i === failAt ? "failed" : "passed";
        setStates((prev) => prev.map((s, idx) => (idx === i ? settled : s)));
        if (i === failAt) break;
        await sleep(settleMs);
      }

      if (cancelled()) return;
      setRunning(false);
      setFinished(true);
    },
    [count, stepMs, settleMs, makeIdle]
  );

  // Inspect a stage without running: mark everything before it as passed so the
  // detail panel reads in context. No-op while a run is in flight.
  const focusStage = useCallback(
    (i: number) => {
      if (runId.current && running) return;
      setFocus(i);
      setStates(
        Array.from({ length: count }, (_, idx): StageState =>
          idx < i ? "passed" : idx === i ? "active" : "idle"
        )
      );
    },
    [running, count]
  );

  return { states, focus, running, finished, activeKey, run, reset, focusStage };
}
