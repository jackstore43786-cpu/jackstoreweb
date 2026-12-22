import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/marketplace';
import { formatPkr, getDiscountedPrice } from '../utils/format';
import { AddButton } from './Detail';
import { CountUp, EASE } from './Motion';
import { playSound } from '../utils/sfx';
import { Kinetic, Rolling } from './Elite';

const priceOf = (p: Product) => getDiscountedPrice(p.pricePkr, p.discountPercent);

/* ---------------- First-visit drop-in ---------------- */

const SEEN = 'jgs_intro';

function introNeeded() {
  try {
    return (
      !sessionStorage.getItem(SEEN) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

/** Seconds the hero should wait so its entrance is not hidden behind the intro. */
export const INTRO_DELAY = introNeeded() ? 1.6 : 0;

export function Intro() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>(() =>
    introNeeded() ? 'loading' : 'done'
  );

  // Timers, not animation callbacks, so the cover can never get stuck on screen.
  useEffect(() => {
    if (phase === 'done') return;
    const timer = window.setTimeout(
      () => {
        if (phase === 'loading') {
          setPhase('leaving');
          return;
        }
        try {
          sessionStorage.setItem(SEEN, '1');
        } catch {
          // Without storage the intro simply plays again next visit.
        }
        setPhase('done');
      },
      phase === 'loading' ? 1500 : 650
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'done') return null;

  const leaving = phase === 'leaving';
  const half = 'absolute inset-x-0 h-1/2 bg-stage';
  const slide = { duration: 0.6, ease: [0.76, 0, 0.24, 1] as const };

  return (
    <div
      data-intro
      aria-hidden="true"
      className={`fixed inset-0 z-[70] text-white ${leaving ? 'pointer-events-none' : ''}`}
    >
      <motion.div className={`${half} top-0`} animate={{ y: leaving ? '-100%' : '0%' }} transition={slide} />
      <motion.div className={`${half} bottom-0`} animate={{ y: leaving ? '100%' : '0%' }} transition={slide} />
      <motion.div
        animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 1.3 : 1 }}
        transition={{ duration: 0.25 }}
        className="relative flex h-full flex-col items-center justify-center gap-5 px-4"
      >
        <motion.p
          initial={{ scale: 1.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="text-center font-display text-5xl font-bold uppercase italic sm:text-7xl"
        >
          Jack <span className="text-sunset">Gaming</span> Store
        </motion.p>
        <div className="h-1.5 w-64 bg-white/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.3, ease: 'easeInOut' }}
            className="bg-sunset h-full origin-left"
          />
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- Air drop: scroll to land and open the crate ---------------- */

const DROP_IDS = ['prod-1', 'prod-2', 'prod-3'];

/** A CSS 3D crate. --s is its edge length. */
function Crate({ spin, lid }: { spin: MotionValue<number>; lid: MotionValue<number> }) {
  const face = 'crate-face absolute inset-0';
  const half = 'calc(var(--s) / 2)';
  return (
    <motion.div
      style={{ rotateX: -22, rotateY: spin, transformStyle: 'preserve-3d' }}
      className="relative h-[var(--s)] w-[var(--s)]"
    >
      <div className={face} style={{ transform: `translateZ(${half})` }}>
        <span className="crate-stencil">UC</span>
      </div>
      <div className={face} style={{ transform: `rotateY(180deg) translateZ(${half})` }} />
      <div className={face} style={{ transform: `rotateY(90deg) translateZ(${half})` }}>
        <span className="crate-stencil">UC</span>
      </div>
      <div className={face} style={{ transform: `rotateY(-90deg) translateZ(${half})` }} />
      <div className="absolute inset-0 bg-[#2a0d0a]" style={{ transform: `rotateX(-90deg) translateZ(${half})` }} />
      {/* Lid: hinged on the back top edge, covered by the blue tarp. */}
      <motion.div
        className="crate-lid absolute inset-0"
        style={{ z: 'calc(var(--s) / -2)', rotateX: lid, transformOrigin: '50% 0%' }}
      />
    </motion.div>
  );
}

function Parachute() {
  return (
    <svg viewBox="0 0 220 150" className="h-full w-full" aria-hidden="true">
      <path d="M10 80 C10 -16 210 -16 210 80 Q185 62 160 80 Q135 62 110 80 Q85 62 60 80 Q35 62 10 80Z" fill="#2456c9" />
      <path d="M60 80 C62 20 85 8 110 8 C135 8 158 20 160 80 Q135 62 110 80 Q85 62 60 80Z" fill="#3b76ee" />
      <path d="M10 80 L104 148 M60 80 L107 148 M110 80 L110 148 M160 80 L113 148 M210 80 L116 148" stroke="#cbd3e1" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function DropScene({ progress }: { progress: MotionValue<number> }) {
  const { state, addToCart } = useStore();
  const packs = DROP_IDS.map((id) => state.products.find((p) => p.id === id)).filter((p) => p !== undefined);
  const [opened, setOpened] = useState(false);
  const last = useRef(0);
  useMotionValueEvent(progress, 'change', (v) => {
    // Sounds only on the way down, as the crate lands and then opens.
    if (last.current < 0.34 && v >= 0.34) playSound('land');
    if (last.current < 0.56 && v >= 0.56) playSound('open');
    last.current = v;
    setOpened(v > 0.56);
  });

  const fall = useTransform(progress, [0, 0.34, 0.4, 0.45], ['-75vh', '0vh', '-4vh', '0vh']);
  const spin = useTransform(progress, [0, 0.4, 1], [-140, -32, -20]);
  const lid = useTransform(progress, [0.46, 0.62], [90, 215]);
  const chute = useTransform(progress, [0.32, 0.42], [1, 0]);
  const chuteLift = useTransform(progress, [0.32, 0.45], [0, -90]);
  const dust = useTransform(progress, [0.33, 0.42, 0.55], [0, 1, 0]);
  const spread = useTransform(progress, [0.33, 0.55], [0.3, 1.4]);
  const burst = useTransform(progress, [0.48, 0.62], [0, 1]);

  return (
    <div className="wrap relative grid w-full grid-cols-[minmax(0,1fr)] items-center gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))] lg:gap-10">
      <div className="order-1">
        <Kinetic>
          Air drop <span className="text-sunset">incoming</span>
        </Kinetic>
        <p className="mt-2 max-w-md text-white/70">Scroll to land the crate and crack it open.</p>
        <ul className="mt-4 hidden space-y-3 lg:block">
          {packs.map((p, i) => (
            <DropRow key={p.id} pack={p} index={i} opened={opened} onAdd={() => addToCart(p.id, 1, false)} />
          ))}
        </ul>
      </div>

      <div className="crate-stage order-2 flex h-72 items-end justify-center pb-4 sm:h-80 lg:h-[30rem] lg:pb-16">
        <motion.div style={{ y: fall }} className="relative">
          <motion.div
            style={{ opacity: chute, y: chuteLift }}
            className="absolute bottom-[85%] left-1/2 h-32 w-52 -translate-x-1/2 sm:h-44 sm:w-64"
          >
            <Parachute />
          </motion.div>
          {/* UC bursts out once the lid is up */}
          <motion.img
            src={ASSET_IMAGES.uc}
            alt=""
            style={{ scale: burst, opacity: burst }}
            animate={{ y: opened ? [-4, 6, -4] : 0 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="cut absolute bottom-[105%] left-1/2 z-10 ml-[-3rem] w-24 bg-white sm:ml-[-6rem] sm:w-48"
          />
          <Crate spin={spin} lid={lid} />
          <motion.div
            style={{ opacity: dust, scaleX: spread }}
            className="absolute -bottom-5 -left-10 -right-10 h-5 rounded-[50%] bg-white/30"
          />
        </motion.div>
      </div>

      <ul className="order-3 min-w-0 space-y-2 lg:hidden">
        {packs.map((p, i) => (
          <DropRow key={p.id} pack={p} index={i} opened={opened} onAdd={() => addToCart(p.id, 1, false)} />
        ))}
      </ul>
    </div>
  );
}

function DropRow({
  pack,
  index,
  opened,
  onAdd,
}: {
  key?: string;
  pack: Product;
  index: number;
  opened: boolean;
  onAdd: () => void;
}) {
  return (
    <motion.li
      initial={false}
      animate={{ opacity: opened ? 1 : 0.12, x: opened ? 0 : -50 }}
      transition={{ duration: 0.45, delay: opened ? index * 0.12 : 0, ease: EASE }}
      className="cut flex items-center gap-3 border border-white/15 bg-[#1b1f27] px-4 py-2 lg:py-3"
    >
      <span className="min-w-0 flex-1 truncate font-medium">
        {pack.title.replace('PUBG Mobile ', '').replace(/ (Gift Card|Collector Vault)( Pack)?/, '')}
      </span>
      <span className="text-sunset whitespace-nowrap font-display text-xl font-bold tabular-nums">
        {formatPkr(priceOf(pack))}
      </span>
      <AddButton onAdd={onAdd} disabled={!opened} className="btn btn-sunset cut px-4 py-1.5" />
    </motion.li>
  );
}

export function AirDrop() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Reduced motion: show the landed, opened crate without pinning.
  const settled = useTransform(scrollYProgress, () => 1);

  return (
    <section
      ref={ref}
      data-chapter="Air drop"
      style={{ height: reduced ? 'auto' : '300vh' }}
      className="bg-stage text-white"
    >
      <div
        className={
          reduced ? 'py-16' : 'sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden'
        }
      >
        <DropScene progress={reduced ? settled : scrollYProgress} />
      </div>
    </section>
  );
}

/* ---------------- UC budget builder ---------------- */

/** Best mix of packs for a budget: the most UC that the money can buy. */
function bestMix(packs: Array<{ id: string; uc: number; price: number }>, budget: number) {
  const uc = new Array<number>(budget + 1).fill(0);
  const pick = new Array<number>(budget + 1).fill(-1);
  for (let money = 1; money <= budget; money++) {
    uc[money] = uc[money - 1];
    packs.forEach((p, i) => {
      if (p.price <= money && uc[money - p.price] + p.uc > uc[money]) {
        uc[money] = uc[money - p.price] + p.uc;
        pick[money] = i;
      }
    });
  }
  const counts = packs.map(() => 0);
  for (let money = budget; money > 0; ) {
    const i = pick[money];
    if (i < 0) money -= 1;
    else {
      counts[i] += 1;
      money -= packs[i].price;
    }
  }
  return counts;
}

const PRESETS = [3000, 10000, 25000, 50000];

export function BudgetBuilder() {
  const { state, addToCart, setIsCartOpen } = useStore();
  const [budget, setBudget] = useState(10000);

  const packs = useMemo(
    () =>
      state.products
        .filter((p) => p.categorySlug === 'pubg-uc-gift-cards' && p.approvalStatus === 'approved' && p.stock > 0)
        .map((p) => ({
          id: p.id,
          title: p.title,
          price: priceOf(p),
          uc: Number(/([\d,]+)\s*UC/.exec(p.title)?.[1].replace(/,/g, '') ?? 0),
        }))
        .filter((p) => p.uc > 0),
    [state.products]
  );
  const counts = useMemo(() => bestMix(packs, budget), [packs, budget]);

  if (packs.length === 0) return null;

  const lines = packs.map((p, i) => ({ ...p, count: counts[i] })).filter((p) => p.count > 0);
  const totalUc = lines.reduce((sum, p) => sum + p.uc * p.count, 0);
  const total = lines.reduce((sum, p) => sum + p.price * p.count, 0);

  const addAll = () => {
    lines.forEach((p) => addToCart(p.id, p.count, false));
    setIsCartOpen(true);
  };

  return (
    <section data-chapter="Build your drop" className="wrap py-24">
      <Kinetic>
        How much UC can you <span className="text-sunset">get?</span>
      </Kinetic>
      <p className="mt-3 max-w-xl text-muted">Drag to your budget. We pick the packs that give you the most UC.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="cut border border-line bg-surface p-6 sm:p-10">
          <p className="text-muted">Your budget</p>
          <p className="font-display text-5xl font-bold tabular-nums sm:text-6xl">{formatPkr(budget)}</p>
          <input
            type="range"
            min={3000}
            max={100000}
            step={500}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            aria-label="Budget in rupees"
            className="budget-range mt-6 w-full"
            style={{ ['--fill' as string]: `${((budget - 3000) / 97000) * 100}%` }}
          />
          <div className="mt-5 flex flex-wrap gap-2">
            {PRESETS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBudget(v)}
                className={`btn cut ${budget === v ? 'btn-sunset' : 'btn-quiet'}`}
              >
                {formatPkr(v)}
              </button>
            ))}
          </div>
        </div>

        <div className="cut flex flex-col bg-stage p-6 text-white sm:p-8">
          <p className="text-white/60">You get</p>
          <p
            className="text-sunset tabular-nums font-display text-6xl font-bold tabular-nums sm:text-7xl"
          >
            <Rolling value={totalUc} /> UC
          </p>
          <ul className="mt-4 flex-1 space-y-2 text-sm">
            {lines.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 border-b border-white/10 pb-2">
                <span className="min-w-0 truncate">
                  {p.count} × {p.uc.toLocaleString('en-PK')} UC pack
                </span>
                <span className="tabular-nums">{formatPkr(p.price * p.count)}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={addAll} disabled={lines.length === 0} className="btn btn-sunset cut mt-5 py-4 text-lg">
            <ShoppingBag className="h-5 w-5" /> Add all for {formatPkr(total)}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Screenshot wall ---------------- */

const WALL = [
  ASSET_IMAGES.premiumShowcase,
  ASSET_IMAGES.collectionShowcase,
  ASSET_IMAGES.midBudgetShowcase,
  ASSET_IMAGES.goldenShowcase,
  ASSET_IMAGES.rearCollectionShowcase,
  ASSET_IMAGES.lowBudgetShowcase,
];

/** Two tilted rows of collection art that slide against each other as you scroll. */
export function ShowcaseWall() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-35%']);
  const right = useTransform(scrollYProgress, [0, 1], ['-35%', '0%']);
  const counted = useStore().state.categories.filter((c) => c.isActive).length;

  return (
    <section ref={ref} data-chapter="The locker" className="overflow-hidden bg-stage py-24 text-white">
      <div className="wrap">
        <Kinetic>
          Fill your <span className="text-sunset">locker</span>
        </Kinetic>
        <p className="mt-3 max-w-xl text-white/70">
          UC, passes, popularity, gift cards and gear across <CountUp to={counted} /> categories.
        </p>
      </div>
      <div aria-hidden="true" className="-mx-10 mt-12 -rotate-3 space-y-4 py-6">
        {[left, right].map((x, row) => (
          <motion.div key={row} style={{ x }} className="flex w-max gap-4">
            {[...WALL, ...WALL].map((src, i) => (
              <img
                key={i}
                src={row === 0 ? src : WALL[(i + 3) % WALL.length]}
                alt=""
                loading="lazy"
                className="cut h-40 w-64 shrink-0 object-cover sm:h-56 sm:w-96"
              />
            ))}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
