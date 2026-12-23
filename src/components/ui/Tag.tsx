import { cn } from '../../lib/cn';

interface TagProps {
  label: string;
  variant?: 'default' | 'accent';
}

export function Tag({ label, variant = 'default' }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-xs',
        variant === 'accent' ? 'border-accent/30 bg-accent-soft text-accent' : 'border-border bg-surface-2 text-muted',
      )}
    >
      {label}
    </span>
  );
}

export function TagList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label="Technologies">
      {items.map((item) => (
        <li key={item}>
          <Tag label={item} />
        </li>
      ))}
    </ul>
  );
}
