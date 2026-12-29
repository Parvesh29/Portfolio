import { AnimatePresence, m } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Floating button that appears after the visitor scrolls past the hero. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <m.a
          href="#top"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed right-5 bottom-24 z-40 grid size-11 place-items-center rounded-full border border-border bg-surface/90 text-muted shadow-lg backdrop-blur transition-colors hover:text-accent"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </m.a>
      )}
    </AnimatePresence>
  );
}
