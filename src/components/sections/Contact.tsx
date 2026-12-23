import { CheckCircle2, Loader2, Mail, Send, TriangleAlert } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { profile } from '../../data/portfolio';
import { cn } from '../../lib/cn';
import { MESSAGE_MAX, validateContact, type ContactErrors, type ContactForm } from '../../lib/validateContact';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { SocialLinks } from '../ui/SocialLinks';

/**
 * Set VITE_CONTACT_ENDPOINT (e.g. a Formspree form URL) in a .env file to send
 * messages straight to your inbox. Without it, the form opens the visitor's
 * email app with the message filled in.
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;

const emptyForm: ContactForm = { name: '', email: '', subject: '', message: '' };

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

const inputClasses = (hasError: boolean) =>
  cn(
    'w-full rounded-xl border bg-surface-2 px-4 py-3 text-fg placeholder:text-muted/60 transition-colors outline-none focus:border-accent focus:ring-2 focus:ring-accent/20',
    hasError ? 'border-red-500/70' : 'border-border',
  );

interface FieldProps {
  id: keyof ContactForm;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}

function Field({ id, label, error, optional, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [honeypot, setHoneypot] = useState('');

  const update = (field: keyof ContactForm) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return; // Bots fill hidden fields; people don't.

    const found = validateContact(form);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }

    const subject = form.subject.trim() || `Portfolio enquiry from ${form.name.trim()}`;

    if (!ENDPOINT) {
      const body = `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus('mailto');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, subject }),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      setStatus('sent');
      setForm(emptyForm);
    } catch {
      setStatus('error');
    }
  };

  const describedBy = (field: keyof ContactForm) => (errors[field] ? `${field}-error` : undefined);

  return (
    <Section
      id="contact"
      index="06"
      eyebrow="Contact"
      title="Let's build something together"
      description="I'm open to software engineering opportunities and conversations about full-stack and AI-assisted development. The fastest way to reach me is email."
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <Reveal className="space-y-4">
          <a
            href={`mailto:${profile.email}`}
            className="card group flex items-center gap-4 p-6 transition-colors hover:border-accent/40"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm text-muted">Email</span>
              <span className="block truncate font-medium group-hover:text-accent">{profile.email}</span>
            </span>
          </a>
          <div className="card p-6">
            <p className="mb-4 text-sm text-muted">Find me online</p>
            <SocialLinks showLabels />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6 sm:p-8" aria-describedby="form-status">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy('name')}
                  className={inputClasses(Boolean(errors.name))}
                  placeholder="Your name"
                />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={update('email')}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={describedBy('email')}
                  className={inputClasses(Boolean(errors.email))}
                  placeholder="you@company.com"
                />
              </Field>
            </div>
            <Field id="subject" label="Subject" error={errors.subject} optional>
              <input
                id="subject"
                name="subject"
                value={form.subject}
                onChange={update('subject')}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={describedBy('subject')}
                className={inputClasses(Boolean(errors.subject))}
                placeholder="Role, project or question"
              />
            </Field>
            <Field id="message" label="Message" error={errors.message}>
              <textarea
                id="message"
                name="message"
                rows={5}
                value={form.message}
                onChange={update('message')}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={describedBy('message')}
                className={cn(inputClasses(Boolean(errors.message)), 'resize-y')}
                placeholder="Tell me a little about what you have in mind…"
              />
              <p className="mt-1.5 text-right font-mono text-xs text-muted">
                {form.message.trim().length}/{MESSAGE_MAX}
              </p>
            </Field>

            {/* Hidden from people; catches simple spam bots. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input
                id="company"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-fg px-6 py-3 text-sm font-medium text-bg transition-all hover:-translate-y-0.5 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>

              <div id="form-status" aria-live="polite" className="text-sm">
                {status === 'sent' && (
                  <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" aria-hidden="true" /> Thanks, your message was sent.
                  </p>
                )}
                {status === 'mailto' && (
                  <p className="flex items-center gap-2 text-muted">
                    <CheckCircle2 className="size-4 text-accent" aria-hidden="true" /> Your email app should open with
                    the message ready.
                  </p>
                )}
                {status === 'error' && (
                  <p className="flex items-center gap-2 text-red-500 dark:text-red-400">
                    <TriangleAlert className="size-4" aria-hidden="true" /> Couldn't send. Please email me directly.
                  </p>
                )}
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
