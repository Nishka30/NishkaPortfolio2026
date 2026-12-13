import { SectionHeading } from "./SectionHeading";
import { CallSchedulerSection } from "./callscheduler/CallSchedulerSection";
import { TrailMindSection } from "./trailmind/TrailMindSection";
import { AAFSection } from "./aaf/AAFSection";
import { SentinelSection } from "./sentinel/SentinelSection";
import { MonitoringMcpSection } from "./mcp/MonitoringMcpSection";
import { PainScriptSection } from "./painscript/PainScriptSection";
import { InternalRagCard } from "./rag/InternalRagCard";
import { CareNexusCard } from "./carenexus/CareNexusCard";
import { Reveal } from "./Reveal";

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
      <SectionHeading
        eyebrow="Featured Projects"
        title="Runnable, inspectable systems — not screenshots"
        description="Each case study below renders real interaction, not static images: a call-lifecycle walkthrough for CallScheduler, an offline-to-sync flow for TrailMind, an interactive request-pipeline simulator for the Agentic Assembly Framework, a live risk score from SentinelScan, the tool-registration pipeline behind the Monitoring MCP Toolkit, and a health-check sweep from PainScript."
      />
      <div className="space-y-8">
        <Reveal>
          <CallSchedulerSection />
        </Reveal>
        <Reveal delay={0.05}>
          <TrailMindSection />
        </Reveal>
        <Reveal delay={0.05}>
          <AAFSection />
        </Reveal>
        <Reveal delay={0.05}>
          <SentinelSection />
        </Reveal>
        <Reveal delay={0.05}>
          <MonitoringMcpSection />
        </Reveal>
        <Reveal delay={0.05}>
          <PainScriptSection />
        </Reveal>
        <div className="grid md:grid-cols-2 gap-8">
          <Reveal delay={0.08}>
            <InternalRagCard />
          </Reveal>
          <Reveal delay={0.1}>
            <CareNexusCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
