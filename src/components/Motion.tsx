import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll } from 'framer-motion';
import Lenis from 'lenis';

export const EASE = [0.16, 1, 0.3, 1] as const;

let smooth: Lenis | null = null;

/** Holds the page still while a drawer or dialog is open. */
export function pauseScroll(paused: boolean) {
  document.documentElement.style.overflow = paused ? 'hidden' : '';
  if (paused) smooth?.stop();
  else smooth?.start();
}

/** Inertia scrolling for wheel users. Off when the visitor prefers reduced motion. */
export function useSmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: true, allowNestedScroll: true });
    smooth = lenis;
    return () => {
      smooth = null;
      lenis.destroy();
    };
  }, [reduced]);
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-sunset"
    />
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A line of a headline that rises out of its own mask. */
export function RiseLine({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className="block"
        initial={{ y: '105%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      setValue(to);
      return;
    }
    const run = animate(0, to, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => run.stop();
  }, [seen, to, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

/** Covers the screen with the page name, then slides away. */
export function PageWipe({ view, label }: { view: string; label: string }) {
  const first = useRef(view);
  const [moved, setMoved] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (view !== first.current) setMoved(true);
  }, [view]);

  if (reduced || (!moved && view === first.current)) return null;

  return (
    <motion.div
      key={view}
      aria-hidden="true"
      initial={{ x: '0%' }}
      animate={{ x: '101%' }}
      transition={{ duration: 0.55, delay: 0.28, ease: [0.76, 0, 0.24, 1] }}
      className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center bg-stage"
    >
      <span className="font-display text-6xl font-bold text-sunset sm:text-8xl">{label}</span>
    </motion.div>
  );
}
