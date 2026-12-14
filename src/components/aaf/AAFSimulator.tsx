"use client";

import { motion, AnimatePresence } from "framer-motion";
import { aaf } from "@/lib/content";
import { useSystemTrace, TraceFrame, TraceStage } from "@/components/systemtrace";

type Scenario = (typeof aaf.scenarios)[number];

const toneClasses: Record<string, string> = {
  low: "text-risk-low border-risk-low/40 bg-risk-low/10",
  medium: "text-risk-medium border-risk-medium/40 bg-risk-medium/10",
  high: "text-risk-high border-risk-high/40 bg-risk-high/10",
};

export function AAFSimulator() {
  const { states, running, finished, activeKey, run } = useSystemTrace(aaf.pipeline.length, {
    stepMs: 420,
  });

  function launch(scenario: Scenario) {
    const fails = scenario.failAt >= 0;
    run(scenario.key, {
      stepMs: 420,
      stopAt: fails ? scenario.failAt : undefined,
      failAt: fails ? scenario.failAt : undefined,
    });
  }

  const activeScenario = aaf.scenarios.find((s) => s.key === activeKey) ?? null;
  const result = finished ? activeScenario : null;

  return (
    <TraceFrame title="aaf request-simulator">
      <div className="p-5 md:p-6">
        <p className="font-mono-tag text-[11px] uppercase tracking-wide text-muted mb-3">
          Pick a request
        </p>
        <div className="flex flex-wrap gap-2 mb-6">
          {aaf.scenarios.map((s) => (
            <button
              key={s.key}
              onClick={() => launch(s)}
              disabled={running}
              className={`font-mono-tag text-xs px-3 py-2 rounded-md border transition-colors cursor-pointer disabled:cursor-default ${
                activeKey === s.key
                  ? "border-accent text-accent bg-accent/10"
                  : "border-border text-muted hover:text-foreground hover:border-accent/50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {aaf.pipeline.map((stage, i) => (
            <TraceStage
              key={stage.key}
              index={i}
              state={states[i]}
              label={stage.label}
              variant="tile"
              failTone={activeScenario?.tone ?? "high"}
            />
          ))}
        </div>

        <div className="mt-6 min-h-[64px]">
          <AnimatePresence mode="wait">
            {result && (
              <motion.div
                key={result.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`rounded-lg border p-4 flex items-start gap-3 ${toneClasses[result.tone]}`}
              >
                <span className="font-mono-tag text-sm font-semibold shrink-0">
                  {result.status} {result.statusLabel}
                </span>
                <span className="text-sm leading-relaxed">{result.note}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </TraceFrame>
  );
}
