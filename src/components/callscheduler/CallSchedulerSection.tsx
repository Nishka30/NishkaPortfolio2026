import { callScheduler } from "@/lib/content";
import { Reveal } from "../Reveal";
import { CallLifecycle } from "./CallLifecycle";

export function CallSchedulerSection() {
  return (
    <div id="callscheduler" className="scroll-mt-20 rounded-2xl border border-border bg-panel p-6 md:p-10">
      <div className="max-w-2xl mb-8">
        <p className="font-mono-tag text-[11px] uppercase tracking-wide text-accent mb-2">
          {callScheduler.eyebrow}
        </p>
        <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
          {callScheduler.name}
          <span className="text-muted font-normal text-lg md:text-xl block sm:inline">
            {" "}
            — {callScheduler.subtitle}
          </span>
        </h3>
        <p className="mt-3 text-muted leading-relaxed">{callScheduler.pitch}</p>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 mb-8">
        <div>
          <h4 className="font-display font-semibold text-base mb-1">
            {callScheduler.lifecycleHeading}
          </h4>
          <p className="font-mono-tag text-[11px] uppercase tracking-wide text-muted mb-4">
            Step through the call lifecycle
          </p>
          <Reveal>
            <CallLifecycle />
          </Reveal>
        </div>

        <div>
          <p className="font-mono-tag text-[11px] uppercase tracking-wide text-muted mb-4">
            What I owned
          </p>
          <ul className="space-y-2.5">
            {callScheduler.contribution.map((c) => (
              <li key={c} className="flex gap-3 text-sm text-muted leading-relaxed">
                <span className="text-accent mt-1.5 shrink-0" aria-hidden>
                  ▸
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted italic">{callScheduler.note}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {callScheduler.tech.map((t) => (
          <span
            key={t}
            className="font-mono-tag text-[11px] px-2 py-0.5 rounded border border-border text-muted"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
