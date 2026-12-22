import { Children, isValidElement, useEffect, useRef, type ReactNode } from 'react';
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { EASE } from './Motion';

/* ---------------- Headings that rise word by word ---------------- */

export function Kinetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  // Each word keeps the class of the span it came from, so gradient words stay gradient.
  const words: Array<{ text: string; accent: string }> = [];
  Children.forEach(children, (child) => {
    const element = isValidElement<{ children?: ReactNode; className?: string }>(child) ? child : null;
    const text = element ? String(element.props.children) : String(child ?? '');
    text
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => words.push({ text: word, accent: element?.props.className ?? '' }));
  });

  if (reduced) return <h2 className={`story-title ${className}`}>{children}</h2>;

  return (
    <motion.h2
      initial="down"
      whileInView="up"
      viewport={{ once: true, amount: 0.6 }}
      transition={{ staggerChildren: 0.07 }}
      className={`story-title ${className}`}
    >
      {words.map((word, i) => (
        <span key={i}>
          <span className="-mx-[0.12em] inline-block overflow-hidden px-[0.12em] pb-[0.06em] align-bottom">
            <motion.span
              variants={{ down: { y: '110%', rotate: 6 }, up: { y: 0, rotate: 0 } }}
              transition={{ duration: 0.7, ease: EASE }}
              className={`inline-block origin-bottom-left ${word.accent}`}
            >
              {word.text}
            </motion.span>
          </span>{' '}
        </span>
      ))}
    </motion.h2>
  );
}

/* ---------------- Crossing ribbons driven by scroll speed ---------------- */

const wrapPercent = (v: number) => ((v % 50) - 50) % 50;

function Ribbon({ items, direction, className }: { items: string[]; direction: 1 | -1; className: string }) {
  const reduced = useReducedMotion();
  const offset = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skew = useTransform(velocity, [-3000, 0, 3000], [8, 0, -8]);
  const x = useTransform(offset, (v) => `${wrapPercent(v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const boost = 1 + Math.min(Math.abs(velocity.get()) / 250, 8);
    offset.set(offset.get() + direction * boost * Math.min(delta, 50) * 0.0014);
  });

  return (
    <div className={`w-[120%] -ml-[10%] overflow-hidden py-3 ${className}`}>
      <motion.div style={{ x, skewX: skew }} className="flex w-max">
        {/* Two identical halves, so wrapping at -50% is invisible. */}
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {[...items, ...items].map((item, i) => (
              <span
                key={i}
                className="flex items-center gap-6 whitespace-nowrap pr-6 font-display text-3xl font-bold uppercase italic sm:text-5xl"
              >
                {item}
                <span aria-hidden="true" className="h-3 w-3 rotate-45 bg-current sm:h-4 sm:w-4" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function Ribbons() {
  return (
    <div aria-hidden="true" className="relative overflow-hidden bg-stage py-16 sm:py-24">
      <Ribbon
        items={['PUBG UC', 'Royale Pass', 'Popularity packs', 'Gift cards']}
        direction={-1}
        className="bg-sunset relative z-10 rotate-[-4deg] text-[#1c0d05]"
      />
      <Ribbon
        items={['Pay in rupees', 'Easypaisa', 'JazzCash', 'No password needed']}
        direction={1}
        className="-mt-8 rotate-[4deg] bg-[#2456c9] text-white sm:-mt-12"
      />
    </div>
  );
}

/* ---------------- Cards that deal in, then tilt under the pointer ---------------- */

export function Tilt({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const tiltX = useSpring(0, { stiffness: 200, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 200, damping: 18 });
  const transform = useMotionTemplate`perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

  if (reduced) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 70, rotateX: 28, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: EASE }}
      whileTap={{ scale: 0.98 }}
      style={{ transformPerspective: 900 }}
      className="h-full"
    >
      <motion.div
        style={{ transform }}
        className="h-full"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          tiltX.set((0.5 - (e.clientY - box.top) / box.height) * 9);
          tiltY.set(((e.clientX - box.left) / box.width - 0.5) * 11);
        }}
        onPointerLeave={() => {
          tiltX.set(0);
          tiltY.set(0);
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ---------------- A number that rolls to its new value ---------------- */

export function Rolling({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(shown.current, value, {
      duration: reduced ? 0 : 0.5,
      ease: EASE,
      onUpdate: (v) => {
        shown.current = v;
        node.textContent = Math.round(v).toLocaleString('en-PK');
      },
    });
    return () => controls.stop();
  }, [value, reduced]);

  return <span ref={ref}>{value.toLocaleString('en-PK')}</span>;
}
