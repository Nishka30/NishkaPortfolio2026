import { trailMind } from "@/lib/content";
import { Reveal } from "../Reveal";
import { TrailMindFlow } from "./TrailMindFlow";

export function TrailMindSection() {
  return (
    <div id="trailmind" className="scroll-mt-20 rounded-2xl border border-border bg-panel p-6 md:p-10">
      <div className="max-w-2xl mb-8">
        <p className="font-mono-tag text-[11px] uppercase tracking-wide text-accent mb-2">
          {trailMind.eyebrow}
        </p>
        <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
          {trailMind.name}
          <span className="text-muted font-normal text-lg md:text-xl block sm:inline">
            {" "}
            — {trailMind.subtitle}
          </span>
        </h3>
        <p className="mt-3 text-muted leading-relaxed">{trailMind.pitch}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {trailMind.stack.map((s) => (
          <div key={s.key} className="rounded-lg border border-border bg-panel-2 p-4">
            <p className="font-mono-tag text-[11px] uppercase tracking-wide text-accent mb-1">
              {s.label}
            </p>
            <p className="text-sm text-muted">{s.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 mb-8">
        <div>
          <h4 className="font-display font-semibold text-base mb-1">{trailMind.flowHeading}</h4>
          <p className="font-mono-tag text-[11px] uppercase tracking-wide text-muted mb-4">
            Capture offline, then sync &amp; resolve
          </p>
          <Reveal>
            <TrailMindFlow />
          </Reveal>
        </div>

        <div>
          <p className="font-mono-tag text-[11px] uppercase tracking-wide text-muted mb-4">
            What I owned
          </p>
          <ul className="space-y-2.5">
            {trailMind.contribution.map((c) => (
              <li key={c} className="flex gap-3 text-sm text-muted leading-relaxed">
                <span className="text-accent mt-1.5 shrink-0" aria-hidden>
                  ▸
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted italic">{trailMind.note}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {trailMind.tech.map((t) => (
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
