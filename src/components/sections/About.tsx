import { Sparkles, Target } from 'lucide-react';
import { about } from '../../data/portfolio';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';

export function About() {
  return (
    <Section id="about" index="01" eyebrow="About me" title="Engineer who cares how the whole system works">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Reveal className="space-y-5 text-lg leading-relaxed text-muted">
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </Reveal>

        <div className="space-y-4">
          <Reveal delay={0.1} className="card p-6">
            <p className="font-mono text-xs tracking-wider text-muted uppercase">Experience</p>
            <p className="mt-2 text-5xl font-semibold tracking-tight">
              {about.experienceYears}
              <span className="ml-1 text-2xl text-muted">years</span>
            </p>
            <p className="mt-2 text-sm text-muted">{about.experienceDetail}</p>
          </Reveal>

          <Reveal delay={0.15} className="card p-6">
            <p className="flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
              <Sparkles className="size-3.5 text-accent" aria-hidden="true" /> Technical interests
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {about.interests.map((interest) => (
                <li key={interest} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-sm">
                  {interest}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.2} className="card p-6">
            <p className="flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
              <Target className="size-3.5 text-accent" aria-hidden="true" /> Career goal
            </p>
            <p className="mt-3 leading-relaxed">{about.careerGoal}</p>
          </Reveal>
        </div>
      </div>

      <Reveal className="mt-16">
        <h3 className="mb-6 text-xl font-semibold">How I approach software</h3>
      </Reveal>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {about.principles.map(({ title, description, icon: Icon }, i) => (
          <Reveal
            as="li"
            key={title}
            delay={i * 0.06}
            className="card group p-6 transition-colors hover:border-accent/40"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h4 className="mt-4 font-semibold">{title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
