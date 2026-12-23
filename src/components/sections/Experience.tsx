import { Building2, CalendarDays, CheckCircle2 } from 'lucide-react';
import { experiences } from '../../data/portfolio';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { TagList } from '../ui/Tag';

export function Experience() {
  return (
    <Section id="experience" index="03" eyebrow="Professional experience" title="Where I've worked">
      <ol className="relative space-y-10 border-l border-border pl-8 sm:pl-10">
        {experiences.map((job, i) => (
          <Reveal as="li" key={`${job.role}-${job.start}`} delay={i * 0.05} className="relative">
            <span
              className="absolute top-1.5 -left-[2.55rem] grid size-5 place-items-center rounded-full border border-accent/50 bg-bg sm:-left-[3.05rem]"
              aria-hidden="true"
            >
              <span className={i === 0 ? 'size-2 rounded-full bg-accent' : 'size-2 rounded-full bg-muted'} />
            </span>

            <article className="card p-6 sm:p-8">
              <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-xl font-semibold">
                    {job.role}
                    {job.type && <span className="ml-2 align-middle text-sm font-normal text-muted">· {job.type}</span>}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-muted">
                    <Building2 className="size-4" aria-hidden="true" />
                    {job.company}, {job.location}
                  </p>
                </div>
                <p className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-muted">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  <time>{job.start}</time> – <time>{job.end}</time>
                </p>
              </header>

              <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                <div>
                  <h4 className="mb-3 font-mono text-xs tracking-wider text-muted uppercase">Responsibilities</h4>
                  <ul className="space-y-2.5 text-[15px] leading-relaxed text-muted">
                    {job.responsibilities.map((r) => (
                      <li key={r} className="flex gap-3">
                        <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-muted/60" aria-hidden="true" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-3 font-mono text-xs tracking-wider text-muted uppercase">Key contributions</h4>
                  <ul className="space-y-3">
                    {job.contributions.map((c) => (
                      <li key={c} className="flex gap-3 text-[15px] leading-relaxed">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <TagList items={job.technologies} className="mt-6 border-t border-border pt-6" />
            </article>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
