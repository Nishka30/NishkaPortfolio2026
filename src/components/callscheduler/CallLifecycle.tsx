"use client";

import { callScheduler } from "@/lib/content";
import {
  useSystemTrace,
  TraceFrame,
  TraceControls,
  TraceStage,
  InspectPanel,
} from "@/components/systemtrace";

const stages = callScheduler.lifecycle;

export function CallLifecycle() {
  const { states, focus, running, finished, run, reset, focusStage } = useSystemTrace(
    stages.length,
    { stepMs: 640 }
  );

  const active = stages[focus];

  return (
    <TraceFrame
      title="call-lifecycle"
      right={
        <TraceControls
          onRun={() => run("call", { stepMs: 640 })}
          onReset={reset}
          running={running}
          runLabel="run call"
          runningLabel="running…"
        />
      }
    >
      <div className="p-5 grid md:grid-cols-[1fr_0.9fr] gap-5">
        {/* Vertical lifecycle rail */}
        <ol className="relative">
          {stages.map((stage, i) => {
            const last = i === stages.length - 1;
            const lineLit = states[i] !== "idle" || states[i + 1] !== "idle";
            return (
              <li key={stage.key} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && (
                  <span
                    aria-hidden
                    className={`absolute left-[11px] top-6 bottom-0 w-px ${
                      lineLit ? "bg-accent/40" : "bg-border"
                    }`}
                  />
                )}
                <TraceStage
                  index={i}
                  state={states[i]}
                  label={stage.label}
                  variant="rail"
                  focused={focus === i}
                  onSelect={focusStage}
                />
              </li>
            );
          })}
        </ol>

        {/* Detail console */}
        <div className="self-start">
          <InspectPanel
            header={`Stage ${focus + 1} / ${stages.length}`}
            stageKey={active.key}
            title={active.label}
            detail={active.detail}
            footer={
              finished ? (
                <p className="mt-3 font-mono-tag text-[11px] text-risk-low">
                  ✓ appointment booked — lead reconciled to CRM
                </p>
              ) : undefined
            }
          />
        </div>
      </div>
    </TraceFrame>
  );
}
