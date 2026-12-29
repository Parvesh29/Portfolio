import { AnimatePresence, m } from 'framer-motion';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState, type MouseEvent } from 'react';
import { navItems, profile } from '../../data/portfolio';
import { useActiveSection } from '../../hooks/useActiveSection';
import type { Theme } from '../../hooks/useTheme';
import { cn } from '../../lib/cn';

const sectionIds = navItems.map((item) => item.id);

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const active = useActiveSection(sectionIds);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu with Escape, and when the screen grows to desktop size.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const media = window.matchMedia('(min-width: 768px)');
    const onResize = () => media.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    media.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      media.removeEventListener('change', onResize);
    };
  }, [open]);

  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  // On mobile, close the menu first and then scroll. Letting the browser follow the
  // link while the menu collapses cancels the smooth scroll in some browsers.
  const goToSection = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).blur();
    setOpen(false);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', `#${id}`);
    });
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled || open ? 'border-b border-border bg-bg/80 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <nav aria-label="Main" className="container-page flex h-16 items-center justify-between">
        <a
          href="#top"
          className="group flex items-center gap-2.5 font-semibold"
          aria-label={`${profile.name}, back to top`}
        >
          <img
            src="/parvesh-avatar.jpeg"
            alt=""
            aria-hidden="true"
            className="size-8 rounded-lg border border-border object-cover object-[center_35%]"
          />
          <span className="hidden sm:inline">{profile.name}</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'block rounded-lg px-3 py-2 text-sm transition-colors duration-300',
                    isActive ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg',
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="grid size-9 place-items-center rounded-lg border border-border text-muted transition-colors hover:text-fg"
          >
            <ThemeIcon className="size-4" aria-hidden="true" />
          </button>
          {/* <a
            href={profile.resumeUrl}
            download={profile.resumeFileName}
            className="hidden items-center gap-2 rounded-lg bg-fg px-3.5 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent sm:inline-flex"
          >
            <Download className="size-4" aria-hidden="true" />
            Resume
          </a> */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-9 place-items-center rounded-lg border border-border text-fg md:hidden"
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            // Fade and slide rather than animating height: measuring 'auto' height
            // briefly resets the scroll position, which would cancel the jump.
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden"
          >
            <ul className="container-page flex flex-col gap-1 pb-5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => goToSection(e, item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={cn(
                      'block rounded-lg px-3 py-3 text-base',
                      active === item.id ? 'bg-surface-2 text-fg' : 'text-muted',
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href={profile.resumeUrl}
                  download={profile.resumeFileName}
                  className="flex items-center justify-center gap-2 rounded-lg bg-fg px-3 py-3 font-medium text-bg"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download resume
                </a>
              </li>
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
