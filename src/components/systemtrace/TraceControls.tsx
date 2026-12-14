import { Play, RotateCcw } from "lucide-react";

// Shared run / reset controls for traces that play a single sequence
// (the scenario-grid layout supplies its own buttons instead).
export function TraceControls({
  onRun,
  onReset,
  running,
  runLabel,
  runningLabel,
}: {
  onRun: () => void;
  onReset: () => void;
  running: boolean;
  runLabel: string;
  runningLabel: string;
}) {
  return (
    <>
      <button
        onClick={onRun}
        disabled={running}
        className="font-mono-tag text-[11px] px-2.5 py-1 rounded-md border border-accent text-accent hover:bg-accent hover:text-accent-fg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
      >
        <Play size={11} />
        {running ? runningLabel : runLabel}
      </button>
      <button
        onClick={onReset}
        aria-label="Reset"
        className="font-mono-tag text-[11px] p-1.5 rounded-md border border-border text-muted hover:text-foreground hover:border-accent/50 transition-colors cursor-pointer"
      >
        <RotateCcw size={11} />
      </button>
    </>
  );
}
