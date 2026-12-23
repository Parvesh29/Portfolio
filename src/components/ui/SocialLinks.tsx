import { profile } from '../../data/portfolio';
import { cn } from '../../lib/cn';

interface SocialLinksProps {
  showLabels?: boolean;
  className?: string;
}

export function SocialLinks({ showLabels = false, className }: SocialLinksProps) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-2', className)}>
      {profile.socials.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={showLabels ? undefined : `${label} (opens in a new tab)`}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border border-border bg-surface text-sm text-muted transition-colors hover:border-accent/50 hover:text-accent',
              showLabels ? 'px-3 py-2' : 'p-2.5',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {showLabels && <span>{label}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
