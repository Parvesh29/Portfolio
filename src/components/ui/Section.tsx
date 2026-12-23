import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Reveal } from './Reveal';

interface SectionProps {
  id: string;
  /** Small numbered label above the title, e.g. "02". */
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, index, eyebrow, title, description, children, className }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn('py-20 sm:py-24', className)}>
      <div className="container-page">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 font-mono text-sm text-accent">
            <span className="text-muted">{index}.</span> {eyebrow}
          </p>
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h2>
          {description && <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
