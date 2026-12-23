import { Award, ExternalLink, GraduationCap } from 'lucide-react';
import { certifications, education } from '../../data/portfolio';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';

export function Education() {
  return (
    <Section id="education" index="05" eyebrow="Education & certifications" title="Learning, formal and ongoing">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <GraduationCap className="size-5 text-accent" aria-hidden="true" /> Education
          </h3>
          <ol className="space-y-4">
            {education.map((edu, i) => (
              <Reveal
                as="li"
                key={edu.degree}
                delay={i * 0.06}
                className="card p-6 transition-colors hover:border-accent/40"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="font-semibold">{edu.degree}</h4>
                    <p className="mt-1 text-sm text-muted">
                      {edu.institution}, {edu.location}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-xs text-muted">
                    {edu.start} – {edu.end}
                  </p>
                </div>
                <p className="mt-4 inline-block rounded-md bg-accent-soft px-2.5 py-1 font-mono text-xs text-accent">
                  {edu.score}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>

        <div id="certifications">
          <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <Award className="size-5 text-accent" aria-hidden="true" /> Certifications
          </h3>
          <ul className="space-y-3">
            {certifications.map((cert, i) => (
              <Reveal
                as="li"
                key={cert.name}
                delay={i * 0.06}
                className="card flex items-start gap-4 p-5 transition-colors hover:border-accent/40"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-accent">
                  <Award className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-medium leading-snug">{cert.name}</h4>
                  <p className="mt-1 text-sm text-muted">
                    {cert.issuer} · {cert.date}
                  </p>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline"
                    >
                      View credential <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
