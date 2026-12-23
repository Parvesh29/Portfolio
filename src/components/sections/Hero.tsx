import { m } from 'framer-motion';
import { ArrowRight, Download, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { profile, stats } from '../../data/portfolio';
import { ButtonLink } from '../ui/Button';
import { SocialLinks } from '../ui/SocialLinks';

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

/* Small syntax-colour helpers for the code card. */
const K = ({ children }: { children: ReactNode }) => <span className="text-accent-2">{children}</span>;
const S = ({ children }: { children: ReactNode }) => (
  <span className="text-emerald-600 dark:text-emerald-400">&quot;{children}&quot;</span>
);
const P = ({ children }: { children: ReactNode }) => <span className="text-fg">{children}</span>;

const codeLines: ReactNode[] = [
  <>
    <K>const</K> <P>engineer</P> = {'{'}
  </>,
  <>
    {' '}
    name: <S>{profile.name}</S>,
  </>,
  <>
    {' '}
    role: <S>Software Engineer</S>,
  </>,
  <>
    {' '}
    experience: <S>~2 years</S>,
  </>,
  <>
    {' '}
    backend: [<S>C#</S>, <S>ASP.NET Core</S>, <S>FastAPI</S>],
  </>,
  <>
    {' '}
    frontend: [<S>React</S>, <S>TypeScript</S>],
  </>,
  <>
    {' '}
    data: [<S>SQL Server</S>, <S>PostgreSQL</S>],
  </>,
  <>
    {' '}
    ai: [<S>RAG</S>, <S>pgvector</S>, <S>Azure AI Foundry</S>],
  </>,
  <>{'}'};</>,
];

function CodeCard() {
  return (
    <m.div
      {...fadeUp(0.35)}
      className="card relative hidden overflow-hidden shadow-[0_30px_80px_-40px_var(--accent)] sm:block"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2 border-b border-border bg-surface-2 px-4 py-3">
        <span className="size-3 rounded-full bg-red-400/80" />
        <span className="size-3 rounded-full bg-amber-400/80" />
        <span className="size-3 rounded-full bg-emerald-400/80" />
        <span className="ml-3 font-mono text-xs text-muted">engineer.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-7 text-muted sm:text-sm">
        {codeLines.map((line, i) => (
          <m.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.55 + i * 0.07 }}
            className="whitespace-pre"
          >
            <span className="mr-4 inline-block w-4 text-right text-muted/50 select-none">{i + 1}</span>
            {line}
          </m.div>
        ))}
      </pre>
    </m.div>
  );
}

export function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      <div className="grid-backdrop pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute top-24 left-1/2 -z-10 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />

      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <m.p
            {...fadeUp(0)}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 font-mono text-xs text-muted"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {profile.title}
          </m.p>

          <m.h1 {...fadeUp(0.08)} className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Hi, I&apos;m <span className="text-gradient">{profile.name}</span>
          </m.h1>

          <m.p {...fadeUp(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-fg/90 sm:text-xl">
            {profile.intro}
          </m.p>
          <m.p {...fadeUp(0.22)} className="mt-4 max-w-xl leading-relaxed text-muted">
            {profile.summary}
          </m.p>

          <m.div {...fadeUp(0.3)} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={profile.resumeUrl} download={profile.resumeFileName}>
              <Download className="size-4" aria-hidden="true" />
              Download resume
            </ButtonLink>
            <ButtonLink href="#contact" variant="secondary">
              Contact me
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </m.div>

          <m.div {...fadeUp(0.38)} className="mt-8 flex flex-wrap items-center gap-4">
            <SocialLinks showLabels />
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="size-4" aria-hidden="true" />
              {profile.location}
            </span>
          </m.div>
        </div>

        <CodeCard />
      </div>

      <div className="container-page mt-16 sm:mt-20">
        <m.dl
          {...fadeUp(0.5)}
          className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4"
          style={{ gap: '1px' }}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="bg-surface p-5 sm:p-6">
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</span>
                <span className="mt-1 block text-sm leading-snug text-muted">{stat.label}</span>
              </dd>
            </div>
          ))}
        </m.dl>
      </div>
    </section>
  );
}
