import { skillCategories } from '../../data/portfolio';
import { cn } from '../../lib/cn';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';

export function Skills() {
  return (
    <Section
      id="skills"
      index="02"
      eyebrow="Technical skills"
      title="From database to browser, plus AI"
      description="The languages, frameworks and tools I use in production and in recent AI work."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map(({ title, icon: Icon, skills }, i) => {
          // The last category (AI tools) fills the final row, so the grid never ends with a lone card.
          const isLast = i === skillCategories.length - 1;
          return (
            <Reveal
              as="li"
              key={title}
              delay={(i % 3) * 0.06}
              className={cn(
                'card group relative overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40',
                isLast && 'border-accent/30 sm:col-span-2 lg:col-span-3',
              )}
            >
              <div className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-accent/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold">{title}</h3>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={title}>
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-md border border-border bg-surface-2 px-2.5 py-1 font-mono text-xs text-muted transition-colors group-hover:text-fg"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}
