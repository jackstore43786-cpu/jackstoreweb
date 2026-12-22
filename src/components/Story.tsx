import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Check, Lock, X } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import type { Product } from '../types/marketplace';
import { EASE } from './Motion';
import { ProductImage } from './ProductImage';
import { Kinetic } from './Elite';

/** A tall section whose content stays on screen while scroll plays it through. */
function Pinned({
  length,
  chapter,
  className = '',
  children,
}: {
  length: number;
  chapter: string;
  className?: string;
  children: (progress: MotionValue<number>, ref: RefObject<HTMLElement | null>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section ref={ref} data-chapter={chapter} style={{ height: `${length * 100}vh` }} className={className}>
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden">
        {children(scrollYProgress, ref)}
      </div>
    </section>
  );
}

function useStage(progress: MotionValue<number>, marks: number[]) {
  const [stage, setStage] = useState(0);
  const read = (v: number) => setStage(marks.filter((m) => v >= m).length);
  useMotionValueEvent(progress, 'change', read);
  return stage;
}

/* ---------------- Chapter: the trap ---------------- */

function TrapScene({ progress }: { progress: MotionValue<number> }) {
  const stage = useStage(progress, [0.12, 0.4, 0.66]);
  const zoom = useTransform(progress, [0, 1], [1, 1.2]);

  return (
    <>
      <motion.img
        src={ASSET_IMAGES.collectionShowcase}
        alt=""
        style={{ scale: zoom }}
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-stage via-stage/85 to-stage/40" />
      <div className="wrap relative grid w-full items-center gap-8 lg:grid-cols-2">
        <div>
          <Kinetic>
            Your account took months. <span className="text-sunset">A thief needs one message.</span>
          </Kinetic>
          <p className="mt-4 max-w-md text-white/70 sm:text-lg">
            No real top-up needs your password or OTP. Keep scrolling to see the difference.
          </p>
        </div>

        <div className="space-y-4 text-sm sm:text-base">
          <motion.div
            animate={{ opacity: stage >= 1 ? 1 : 0, x: stage >= 1 ? 0 : 60 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="cut relative max-w-sm bg-[#262b36] p-4"
          >
            <p className="text-xs text-white/50">An example of a scam message</p>
            <p className="mt-1 text-white">“Send me your login and OTP, I’ll add the UC myself.”</p>
            <motion.span
              animate={{ opacity: stage >= 2 ? 1 : 0, scale: stage >= 2 ? 1 : 2.4, rotate: -10 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="absolute -right-2 -top-4 flex items-center gap-1 rounded-md border-4 border-[#ff5247] bg-stage px-3 py-1 font-display text-2xl font-bold text-[#ff5247]"
            >
              <X className="h-6 w-6" /> Never
            </motion.span>
          </motion.div>

          <motion.div
            animate={{ opacity: stage >= 3 ? 1 : 0, y: stage >= 3 ? 0 : 40 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="cut ml-auto max-w-sm bg-white p-4 text-[#14171c]"
          >
            <p className="flex items-center gap-2 font-semibold text-[#12703c]">
              <Check className="h-4 w-4" /> What we ask for
            </p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums">UID 5194827361</p>
            <p className="mt-1 text-sm text-[#545d6b]">
              A public number, and only for in-game gifts and plans. Codes need nothing at all.
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}

export function TrapChapter() {
  return (
    <Pinned length={2.6} chapter="The trap" className="bg-stage text-white">
      {(progress) => <TrapScene progress={progress} />}
    </Pinned>
  );
}

/* ---------------- Chapter: following one order ---------------- */

const STEPS = [
  ['Pick your UC', 'Add it to your cart. The price you see is in rupees.'],
  ['Pay from your own app', 'Send the amount by Easypaisa, JazzCash or bank transfer.'],
  ['We check the payment', 'Your transaction ID is matched against the payment record. A screenshot is not enough.'],
  ['You get the code', 'It appears in your account. You redeem it yourself.'],
];

function OrderScene({ progress }: { progress: MotionValue<number> }) {
  const step = useStage(progress, [0.25, 0.5, 0.75]);

  return (
    <div className="wrap grid w-full items-center gap-6 lg:grid-cols-2 lg:gap-14">
      <div>
        <Kinetic>Follow one order</Kinetic>
        <ol className="mt-4 sm:mt-8">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="relative flex gap-4 pb-3 sm:pb-6">
              {i < STEPS.length - 1 && (
                <span className="absolute bottom-0 left-[1.1rem] top-9 w-0.5 bg-line">
                  <motion.span
                    animate={{ scaleY: step > i ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                    className="bg-sunset block h-full w-full origin-top"
                  />
                </span>
              )}
              <span
                className={`cut flex h-9 w-9 shrink-0 items-center justify-center font-display text-xl font-bold transition-colors ${
                  i <= step ? 'bg-sunset text-[#1c0d05]' : 'bg-surface-2 text-muted'
                }`}
              >
                {i + 1}
              </span>
              <div className={`transition-opacity ${i === step ? '' : 'opacity-45'}`}>
                <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>
                {/* Only the active step shows its text on phones, to fit one screen. */}
                <p className={`max-w-md text-sm text-muted ${i === step ? '' : 'hidden sm:block'}`}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="cut border border-white/10 bg-stage p-5 text-white sm:p-8">
        <div className="flex items-center justify-between gap-3 text-sm text-white/55">
          <span>Sample order</span>
          <span className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" /> No password asked
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
            className="mt-4 flex h-40 flex-col items-center justify-center text-center sm:h-64"
          >
            {step === 0 && (
              <>
                <img src={ASSET_IMAGES.uc} alt="" className="cut h-24 bg-white sm:h-44" />
                <p className="mt-3 font-display text-2xl font-bold">660 UC Gift Card</p>
              </>
            )}
            {step === 1 && (
              <>
                <p className="text-white/55">Transaction ID</p>
                <p className="mt-2 font-display text-4xl font-bold tabular-nums sm:text-5xl">EP-7731204958</p>
                <p className="mt-3 text-white/55">Sent with your order</p>
              </>
            )}
            {step === 2 && (
              <>
                <div className="relative overflow-hidden px-4 py-2">
                  <p className="font-display text-4xl font-bold tabular-nums sm:text-5xl">EP-7731204958</p>
                  <motion.span
                    animate={{ left: ['0%', '100%', '0%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="bg-sunset absolute inset-y-0 w-1"
                  />
                </div>
                <p className="mt-4 text-white/70">Matching with the payment record</p>
              </>
            )}
            {step === 3 && (
              <>
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1f9d57]"
                >
                  <Check className="h-9 w-9" />
                </motion.span>
                <p className="mt-4 font-display text-3xl font-bold">Code ready</p>
                <p className="mt-1 text-white/55 tabular-nums">JGS-UC-••••-••••</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function OrderChapter() {
  return (
    <Pinned length={3.4} chapter="Your order">
      {(progress) => <OrderScene progress={progress} />}
    </Pinned>
  );
}

/* ---------------- Chapter: plans, travelled sideways ---------------- */

function PlanCard({
  plan,
  index,
  total,
  onOpen,
}: {
  plan: Product;
  index: number;
  total: number;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="cut group relative h-[52svh] min-h-72 w-full shrink-0 cursor-pointer overflow-hidden bg-[#1b1f27] text-left text-white"
    >
      <ProductImage
        src={plan.imageUrl}
        alt={plan.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-7">
        <span className="text-sm text-white/65 tabular-nums">
          Plan {index + 1} of {total}
        </span>
        <span className="text-sunset mt-1 block font-display text-4xl font-bold leading-none sm:text-5xl">
          {plan.priceRangeLabel}
        </span>
        <span className="mt-2 block font-display text-xl font-semibold leading-tight">{plan.title}</span>
        <span className="mt-3 inline-flex items-center gap-2 font-semibold">
          View plan <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-2" />
        </span>
      </span>
    </button>
  );
}

function PlanRail({
  progress,
  section,
  plans,
  onOpen,
}: {
  progress: MotionValue<number>;
  section: RefObject<HTMLElement | null>;
  plans: Product[];
  onOpen: (id: string) => void;
}) {
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (view.current && track.current) {
        setTravel(Math.max(0, track.current.scrollWidth - view.current.clientWidth));
      }
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (view.current) watch.observe(view.current);
    return () => watch.disconnect();
  }, [plans.length]);

  const x = useTransform(progress, [0.05, 0.95], [0, -travel]);

  // Tabbing to an off-screen card scrolls the page to where that card is showing.
  const reveal = (i: number) => {
    const el = section.current;
    if (!el) return;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + distance * (0.05 + (0.9 * i) / Math.max(1, plans.length - 1)) });
  };

  return (
    <div className="wrap w-full">
      <Kinetic>
        Pick your <span className="text-sunset">budget</span>
      </Kinetic>
      <p className="mt-2 max-w-xl text-white/70">
        Keep scrolling to move through the plans. We map out the UC gift cards for the one you choose.
      </p>
      <div ref={view} className="mt-6">
        <motion.div ref={track} style={{ x }} className="flex gap-5">
          {plans.map((plan, i) => (
            <div
              key={plan.id}
              className="w-[82%] shrink-0 sm:w-[55%] lg:w-[46%]"
              onFocus={(e) => e.target.matches(':focus-visible') && reveal(i)}
            >
              <PlanCard plan={plan} index={i} total={plans.length} onOpen={() => onOpen(plan.id)} />
            </div>
          ))}
        </motion.div>
      </div>
      <div className="mt-5 h-1 bg-white/15">
        <motion.div style={{ scaleX: progress }} className="bg-sunset h-full origin-left" />
      </div>
    </div>
  );
}

export function PlansChapter({ plans, onOpen }: { plans: Product[]; onOpen: (id: string) => void }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <section data-chapter="Plans" className="bg-stage py-16 text-white">
        <div className="wrap">
          <Kinetic>Pick your budget</Kinetic>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {plans.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} index={i} total={plans.length} onOpen={() => onOpen(plan.id)} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <Pinned length={3.6} chapter="Plans" className="bg-stage text-white">
      {(progress, section) => (
        <PlanRail progress={progress} section={section} plans={plans} onOpen={onOpen} />
      )}
    </Pinned>
  );
}

/* ---------------- Chapter dots ---------------- */

export function ChapterDots() {
  const [chapters, setChapters] = useState<HTMLElement[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
    setChapters(found);
    const onScroll = () => {
      const mid = window.innerHeight / 2;
      let current = 0;
      found.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= mid) current = i;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav aria-label="Page chapters" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      <ul className="space-y-2 rounded-full bg-black/55 px-2 py-3">
        {chapters.map((el, i) => (
          <li key={el.dataset.chapter} className="group relative flex justify-center">
            <span className="pointer-events-none absolute right-7 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-1 text-xs font-semibold text-white opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              {el.dataset.chapter}
            </span>
            <button
              type="button"
              aria-label={el.dataset.chapter}
              aria-current={i === active}
              onClick={() => el.scrollIntoView({ behavior: 'smooth' })}
              className={`w-2 cursor-pointer rounded-full transition-all ${
                i === active ? 'bg-sunset h-7' : 'h-2 bg-white/50 hover:bg-white'
              }`}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
