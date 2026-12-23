import { ArrowUp } from 'lucide-react';
import { profile } from '../../data/portfolio';
import { SocialLinks } from '../ui/SocialLinks';

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="container-page flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-semibold">{profile.name}</p>
          <p className="mt-1 text-sm text-muted">
            © {year} {profile.name}. Built with React, TypeScript and Tailwind CSS.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SocialLinks />
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm text-muted transition-colors hover:text-fg"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
