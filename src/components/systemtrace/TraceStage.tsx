import type { ReactNode } from "react";
import type { StageState } from "./useSystemTrace";

type FailTone = "low" | "medium" | "high";

const failToneClasses: Record<FailTone, string> = {
  low: "border-risk-low/50 text-risk-low bg-risk-low/10",
  medium: "border-risk-medium/50 text-risk-medium bg-risk-medium/10",
  high: "border-risk-high/50 text-risk-high bg-risk-high/10",
};

// The single source of truth for how a stage marker looks in every state.
// This is the logic that used to be copy-pasted across CallScheduler,
// TrailMind and the AAF simulator.
function markerClasses(state: StageState, failTone: FailTone) {
  switch (state) {
    case "active":
      return "border-accent text-accent bg-accent/15";
    case "passed":
      return "border-risk-low/50 text-risk-low bg-risk-low/10";
    case "failed":
      return failToneClasses[failTone];
    default:
      return "border-border text-muted/50";
  }
}

function markerGlyph(state: StageState, index: number) {
  if (state === "passed") return "✓";
  if (state === "failed") return "✕";
  return index + 1;
}

export type TraceStageProps = {
  index: number;
  state: StageState;
  label: string;
  /** rail: dot + label beside it; pill: bordered row; tile: square + label below. */
  variant?: "rail" | "pill" | "tile";
  focused?: boolean;
  /** Colour used when state is "failed" (scenario tone). Defaults to high. */
  failTone?: FailTone;
  badge?: ReactNode;
  onSelect?: (index: number) => void;
  "aria-current"?: boolean;
};

function Marker({
  state,
  index,
  failTone,
  size = "md",
}: {
  state: StageState;
  index: number;
  failTone: FailTone;
  size?: "sm" | "md";
}) {
  // Literal classes so Tailwind emits them (no dynamic interpolation).
  const sizeClass = size === "sm" ? "size-5" : "size-6";
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full border font-mono-tag text-[10px] transition-colors ${sizeClass} ${markerClasses(
        state,
        failTone
      )}`}
    >
      {state === "active" && (
        <span className="absolute inset-0 rounded-full bg-accent/30 animate-ping" aria-hidden />
      )}
      <span className="relative">{markerGlyph(state, index)}</span>
    </span>
  );
}

export function TraceStage({
  index,
  state,
  label,
  variant = "rail",
  focused = false,
  failTone = "high",
  badge,
  onSelect,
  "aria-current": ariaCurrent,
}: TraceStageProps) {
  const interactive = typeof onSelect === "function";
  const current = ariaCurrent ?? focused;

  // Tile: square marker with the label beneath (scenario-grid layout).
  if (variant === "tile") {
    const tileState = markerClasses(state, failTone);
    return (
      <div className="flex flex-col items-center gap-1.5">
        <div
          className={`w-full aspect-square rounded-md border flex items-center justify-center transition-colors duration-300 ${tileState}`}
        >
          <span className="font-mono-tag text-[11px] sm:text-xs">{markerGlyph(state, index)}</span>
        </div>
        <span
          className={`font-mono-tag text-[9px] sm:text-[10px] text-center leading-tight ${
            state === "idle" ? "text-muted/50" : "text-muted"
          }`}
        >
          {label}
        </span>
      </div>
    );
  }

  // Pill: bordered row (two-zone sync flow).
  if (variant === "pill") {
    const pillState =
      state === "active"
        ? "border-accent bg-accent/10"
        : state === "passed"
        ? "border-risk-low/40 bg-risk-low/[0.06]"
        : state === "failed"
        ? failToneClasses[failTone]
        : "border-border bg-background/40" + (interactive ? " hover:border-accent/40" : "");
    const content = (
      <>
        <Marker state={state} index={index} failTone={failTone} size="sm" />
        <span
          className={`font-mono-tag text-[12px] leading-tight ${
            current || state !== "idle" ? "text-foreground" : "text-muted"
          }`}
        >
          {label}
        </span>
        {badge !== undefined && badge}
      </>
    );
    const cls = `w-full flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${pillState}`;
    return interactive ? (
      <button onClick={() => onSelect?.(index)} aria-current={current ? "step" : undefined} className={`${cls} cursor-pointer`}>
        {content}
      </button>
    ) : (
      <div className={cls}>{content}</div>
    );
  }

  // Rail: dot + label beside it (vertical lifecycle).
  const content = (
    <>
      <Marker state={state} index={index} failTone={failTone} size="md" />
      <span
        className={`font-mono-tag text-[13px] pt-0.5 transition-colors ${
          current ? "text-foreground" : "text-muted group-hover:text-foreground"
        }`}
      >
        {label}
      </span>
      {badge}
    </>
  );
  return interactive ? (
    <button
      onClick={() => onSelect?.(index)}
      aria-current={current ? "step" : undefined}
      className="flex items-start gap-3 text-left cursor-pointer group"
    >
      {content}
    </button>
  ) : (
    <div className="flex items-start gap-3">{content}</div>
  );
}
