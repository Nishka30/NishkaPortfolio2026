"use client";

import { useState } from "react";
import { Wifi, WifiOff, ArrowDown } from "lucide-react";
import { trailMind } from "@/lib/content";
import {
  useSystemTrace,
  TraceFrame,
  TraceControls,
  TraceStage,
  InspectPanel,
} from "@/components/systemtrace";

const flow = trailMind.flow;
const SYNC_INDEX = flow.findIndex((s) => s.zone === "boundary");
const offlineNodes = flow.map((s, i) => ({ s, i })).filter((n) => n.s.zone === "offline");
const onlineNodes = flow.map((s, i) => ({ s, i })).filter((n) => n.s.zone === "online");

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function TrailMindFlow() {
  const { states, focus, running, run, reset, focusStage } = useSystemTrace(flow.length);
  const [online, setOnline] = useState(false);
  const [queue, setQueue] = useState(0);

  // Side effects that belong to specific stages, run inside the trace step so
  // the queue fills while "Field Capture" is active and drains during "Sync".
  async function onStageActive(i: number, isCancelled: () => boolean) {
    const stage = flow[i];
    if (stage.key === "capture") {
      for (let q = 1; q <= 3; q++) {
        if (isCancelled()) return;
        setQueue(q);
        await sleep(260);
      }
    } else if (stage.zone === "boundary") {
      setOnline(true);
      for (let q = 3; q >= 0; q--) {
        if (isCancelled()) return;
        setQueue(q);
        await sleep(200);
      }
    } else {
      await sleep(640);
    }
  }

  function handleRun() {
    setOnline(false);
    setQueue(0);
    run("sync", {
      onStageActive,
      onSettle: () => {
        setOnline(true);
        setQueue(0);
      },
    });
  }

  function handleReset() {
    reset();
    setOnline(false);
    setQueue(0);
  }

  function handlePick(i: number) {
    focusStage(i);
    setOnline(flow[i].zone !== "offline");
  }

  const active = flow[focus];

  return (
    <TraceFrame
      title="field-sync"
      right={
        <span
          className={`font-mono-tag text-[10px] flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-colors ${
            online
              ? "border-risk-low/40 text-risk-low bg-risk-low/10"
              : "border-risk-medium/40 text-risk-medium bg-risk-medium/10"
          }`}
        >
          {online ? <Wifi size={11} /> : <WifiOff size={11} />}
          {online ? "online" : "offline"}
        </span>
      }
    >
      <div className="p-5">
        <div className="flex items-center gap-2 mb-5">
          <TraceControls
            onRun={handleRun}
            onReset={handleReset}
            running={running}
            runLabel="capture & sync"
            runningLabel="syncing…"
          />
        </div>

        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-stretch">
          {/* On device — offline */}
          <div className="rounded-lg border border-dashed border-border p-3">
            <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2.5">
              On device
            </p>
            <div className="space-y-2">
              {offlineNodes.map(({ i }) => (
                <TraceStage
                  key={flow[i].key}
                  index={i}
                  state={states[i]}
                  label={flow[i].label}
                  variant="pill"
                  focused={focus === i}
                  onSelect={handlePick}
                  badge={
                    flow[i].key === "queue" && queue > 0 ? (
                      <span className="ml-auto font-mono-tag text-[10px] px-1.5 py-0.5 rounded-full border border-accent/40 text-accent bg-accent/10">
                        {queue} queued
                      </span>
                    ) : undefined
                  }
                />
              ))}
            </div>
          </div>

          {/* Sync boundary */}
          <button
            onClick={() => handlePick(SYNC_INDEX)}
            className="flex md:flex-col items-center justify-center gap-2 cursor-pointer group"
            aria-label={flow[SYNC_INDEX].label}
            aria-current={focus === SYNC_INDEX ? "step" : undefined}
          >
            <span
              className={`flex size-8 items-center justify-center rounded-full border transition-colors ${
                states[SYNC_INDEX] === "active"
                  ? "border-accent text-accent bg-accent/10"
                  : states[SYNC_INDEX] === "passed"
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
                <TraceStage
                  key={flow[i].key}
                  index={i}
                  state={states[i]}
                  label={flow[i].label}
                  variant="pill"
                  focused={focus === i}
                  onSelect={handlePick}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <InspectPanel
            header={
              active.zone === "offline"
                ? "On device · offline"
                : active.zone === "boundary"
                ? "Sync"
                : "Backend · online"
            }
            stageKey={active.key}
            title={active.label}
            detail={active.detail}
          />
        </div>
      </div>
    </TraceFrame>
  );
}
