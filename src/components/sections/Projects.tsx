import { AnimatePresence, m } from 'framer-motion';
import { ChevronDown, ExternalLink, FolderGit2, Lock } from 'lucide-react';
import { useId, useState } from 'react';
import { projects } from '../../data/portfolio';
import type { Project } from '../../types/portfolio';
import { cn } from '../../lib/cn';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { Tag, TagList } from '../ui/Tag';

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const hasLinks = Boolean(project.repoUrl || project.liveUrl);

  return (
    <Reveal
      as="article"
      delay={index * 0.08}
      className="card group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_60px_-36px_var(--accent)]"
    >
      <div className="h-1 w-full bg-gradient-to-r from-accent to-accent-2 opacity-60 transition-opacity group-hover:opacity-100" />
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Tag label={project.visibility} variant="accent" />
          <span className="font-mono text-xs text-muted">{project.period}</span>
        </div>

        <h3 className="mt-4 text-2xl font-semibold tracking-tight">{project.name}</h3>
        <p className="mt-1 text-muted">{project.subtitle}</p>

        <p className="mt-5 leading-relaxed">{project.overview}</p>

        <div className="mt-5 rounded-xl border border-border bg-surface-2 p-4">
          <p className="font-mono text-xs tracking-wider text-muted uppercase">Problem it solves</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{project.problem}</p>
        </div>

        <h4 className="mt-6 font-mono text-xs tracking-wider text-muted uppercase">Key features</h4>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {project.features.map((f) => (
            <li key={f} className="flex gap-2 text-sm leading-relaxed">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls={detailsId}
          className="mt-6 inline-flex items-center gap-2 self-start text-sm font-medium text-accent hover:underline"
        >
          {expanded ? 'Hide my contribution' : 'Show my contribution'}
          <ChevronDown className={cn('size-4 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <m.ul
              id={detailsId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              {project.contributions.map((c) => (
                <li key={c} className="mt-3 flex gap-3 text-[15px] leading-relaxed text-muted first:mt-4">
                  <span className="mt-0.5 font-mono text-accent" aria-hidden="true">
                    →
                  </span>
                  {c}
                </li>
              ))}
            </m.ul>
          )}
        </AnimatePresence>

        <TagList items={project.technologies} className="mt-6 border-t border-border pt-6" />

        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted hover:text-accent"
            >
              <FolderGit2 className="size-4" aria-hidden="true" /> Source code
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted hover:text-accent"
            >
              <ExternalLink className="size-4" aria-hidden="true" /> Live demo
            </a>
          )}
          {!hasLinks && (
            <p className="inline-flex items-center gap-1.5 text-muted">
              <Lock className="size-4" aria-hidden="true" /> Private codebase: details available on request
            </p>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export function Projects() {
  return (
    <Section
      id="projects"
      index="04"
      eyebrow="Projects"
      title="What I've built"
      description="Professional work from my time at Joy IT Solutions. The code is private, so the details here come from my own contributions."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((project, i) => (
          <ProjectCard key={project.name} project={project} index={i} />
        ))}
      </div>
    </Section>
  );
}
