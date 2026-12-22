import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { pauseScroll } from './Motion';

/** An add button that confirms in place, where the eye already is. */
export function AddButton({
  onAdd,
  label = 'Add',
  className,
  disabled,
  ariaLabel,
}: {
  onAdd: () => void;
  label?: string;
  className: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={() => {
        onAdd();
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1400);
      }}
      className={className}
    >
      <span className="grid overflow-hidden">
        {/* Both labels share a cell, so the button never changes width. */}
        <span className={`col-start-1 row-start-1 transition-transform ${added ? '-translate-y-[150%]' : ''}`}>
          {label}
        </span>
        <span
          aria-live="polite"
          className={`col-start-1 row-start-1 flex items-center justify-center gap-1 transition-transform ${
            added ? '' : 'translate-y-[150%]'
          }`}
        >
          {added && (
            <>
              <Check className="h-4 w-4" />
              <span className="sr-only">Added</span>
            </>
          )}
        </span>
      </span>
    </motion.button>
  );
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(
          () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          },
          () => setCopied(false)
        );
      }}
      aria-label={label}
      className="btn btn-quiet shrink-0 px-2.5 py-1 text-xs"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

/** Escape closes, the page behind holds still, and focus goes back where it was. */
export function useOverlay(open: boolean, close: () => void) {
  const latest = useRef(close);
  latest.current = close;

  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && latest.current();
    window.addEventListener('keydown', onKey);
    pauseScroll(true);
    return () => {
      window.removeEventListener('keydown', onKey);
      pauseScroll(false);
      returnTo?.focus({ preventScroll: true });
    };
  }, [open]);
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.5);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-[5.5rem] right-[1.4rem] z-30 hidden h-11 w-11 sm:flex cursor-pointer items-center justify-center rounded-full border border-white/20 bg-stage text-white shadow-lg"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
