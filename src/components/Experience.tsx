import { ArrowUpRight, Award } from "lucide-react";
import {
  techcircle,
  prolifics,
  agenticPlatform,
  priorExperience,
  freelance,
  pepAward,
} from "@/lib/content";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";
import { AgenticPlatformCard } from "./AgenticPlatformCard";

type Bullet = {
  title: string;
  body: string;
  tags: readonly string[];
  href?: string;
};

function BulletCard({ b }: { b: Bullet }) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-sm">{b.title}</h4>
        {b.href && (
          <ArrowUpRight
            size={15}
            className="shrink-0 text-muted group-hover:text-accent transition-colors"
          />
        )}
      </div>
      <p className="mt-2 text-sm text-muted leading-relaxed">{b.body}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {b.tags.map((t) => (
          <span
            key={t}
            className="font-mono-tag text-[11px] px-2 py-0.5 rounded border border-border text-muted"
          >
            {t}
          </span>
        ))}
      </div>
    </>
  );

  if (b.href) {
    return (
      <a
        href={b.href}
        className="group block h-full rounded-lg border border-border bg-panel-2 p-5 transition-colors hover:border-accent/50"
      >
        {inner}
      </a>
    );
  }
  return <div className="h-full rounded-lg border border-border bg-panel-2 p-5">{inner}</div>;
}

function RoleHeader({
  role,
  company,
  location,
  period,
  badge,
  current,
}: {
  role: string;
  company: string;
  location: string;
  period: string;
  badge?: string;
  current?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-8">
      <div>
        <div className="flex items-center gap-2.5">
          {current && (
            <span className="relative flex size-1.5 shrink-0" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
            </span>
          )}
          <h3 className="font-display text-xl md:text-2xl font-semibold">{role}</h3>
          {badge && (
            <span className="font-mono-tag text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded border border-border text-muted">
              {badge}
            </span>
          )}
        </div>
        <p className="text-muted mt-1">
          {company} · {location}
        </p>
      </div>
      <p className="font-mono-tag text-xs text-accent shrink-0">{period}</p>
    </div>
  );
}

export function Experience() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-24">
      <SectionHeading
        eyebrow="Experience"
        title="What I've Actually Shipped"
        description="Current client work at TechCircle, enterprise systems at Prolifics, and the internships before them — in that order."
      />

      {/* TechCircle — current */}
      <Reveal>
        <div className="rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/[0.05] to-transparent p-6 md:p-10">
          <RoleHeader
            role={techcircle.role}
            company={techcircle.company}
            location={techcircle.location}
            period={techcircle.period}
            badge={techcircle.employmentType}
            current
          />
          <p className="-mt-3 mb-8 text-sm text-muted leading-relaxed max-w-3xl">
            {techcircle.summary}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {techcircle.bullets.map((b) => (
              <BulletCard key={b.title} b={b} />
            ))}
          </div>
        </div>
      </Reveal>

      {/* Prolifics */}
      <Reveal>
        <div className="mt-8 rounded-2xl border border-border bg-panel p-6 md:p-10">
          <RoleHeader
            role={prolifics.role}
            company={prolifics.company}
            location={prolifics.location}
            period={prolifics.period}
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {prolifics.bullets.map((b) => (
              <BulletCard key={b.title} b={b} />
            ))}
          </div>

          <AgenticPlatformCard data={agenticPlatform} />

          <div className="mt-5 rounded-lg border border-accent/30 bg-accent/[0.05] p-5 flex items-start gap-3">
            <Award size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <div>
              <p className="font-semibold text-sm">
                {pepAward.title}{" "}
                <span className="font-mono-tag text-[11px] text-accent">· {pepAward.period}</span>
              </p>
              <p className="mt-1 text-sm text-muted leading-relaxed">{pepAward.detail}</p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Internships + freelance */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {priorExperience.map((exp, i) => (
          <Reveal key={exp.company} delay={i * 0.06}>
            <div className="h-full rounded-xl border border-border bg-panel p-6">
              <div className="flex items-baseline justify-between gap-3 mb-2">
                <h4 className="font-semibold">{exp.role}</h4>
                <p className="font-mono-tag text-xs text-muted shrink-0">{exp.period}</p>
              </div>
              <p className="text-sm text-accent mb-3">
                {exp.company} · {exp.location}
              </p>
              <p className="text-sm text-muted leading-relaxed">{exp.body}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {exp.tags.map((t) => (
                  <span
                    key={t}
                    className="font-mono-tag text-[11px] px-2 py-0.5 rounded border border-border text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}

        <Reveal delay={0.12}>
          <div className="h-full rounded-xl border border-border bg-panel p-6">
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <h4 className="font-semibold">{freelance.label}</h4>
              <p className="font-mono-tag text-xs text-muted shrink-0">{freelance.context}</p>
            </div>
            <p className="text-sm text-muted leading-relaxed mt-3">{freelance.body}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
