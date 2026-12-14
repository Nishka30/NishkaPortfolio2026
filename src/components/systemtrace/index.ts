// SystemTrace primitive — the shared grammar behind every interactive case
// study in the Lab. A headless state-machine hook plus presentational atoms;
// each system composes these into its own layout.
export { useSystemTrace } from "./useSystemTrace";
export type { StageState, TraceRun } from "./useSystemTrace";
export { TraceFrame } from "./TraceFrame";
export { TraceControls } from "./TraceControls";
export { TraceStage } from "./TraceStage";
export type { TraceStageProps } from "./TraceStage";
export { InspectPanel } from "./InspectPanel";
