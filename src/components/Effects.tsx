import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { playSound, setSound, soundEnabled } from '../utils/sfx';

/* ---------------- Items fly into the cart ---------------- */

type Flight = { id: number; image: string; from: { x: number; y: number }; to: { x: number; y: number } };

export function CartFlight() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const reduced = useReducedMotion();

  useEffect(() => {
    let count = 0;
    const track = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    const add = (e: Event) => {
      playSound('add');
      const cart = document.querySelector('[data-cart]');
      if (!cart || reduced) return;
      const box = cart.getBoundingClientRect();
      const from = pointer.current.x ? pointer.current : { x: innerWidth / 2, y: innerHeight / 2 };
      setFlights((f) => [
        ...f,
        {
          id: ++count,
          image: (e as CustomEvent<string>).detail,
          from,
          to: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        },
      ]);
    };
    window.addEventListener('pointerdown', track);
    window.addEventListener('jgs:add', add);
    return () => {
      window.removeEventListener('pointerdown', track);
      window.removeEventListener('jgs:add', add);
    };
  }, [reduced]);

  const land = (id: number) => {
    setFlights((f) => f.filter((x) => x.id !== id));
    document
      .querySelector('[data-cart]')
      ?.animate([{ scale: '1' }, { scale: '1.35' }, { scale: '0.9' }, { scale: '1' }], { duration: 450 });
  };

  return (
    <>
      {flights.map((f) => (
        <motion.div
          key={f.id}
          aria-hidden="true"
          initial={{ x: f.from.x - 36, y: f.from.y - 36, scale: 1, rotate: 0 }}
          animate={{
            x: f.to.x - 36,
            y: [f.from.y - 36, Math.min(f.from.y, f.to.y) - 140, f.to.y - 36],
            scale: 0.25,
            rotate: 360,
          }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          onAnimationComplete={() => land(f.id)}
          className="bg-sunset pointer-events-none fixed left-0 top-0 z-[65] h-[72px] w-[72px] rounded-full p-1 shadow-xl"
        >
          {f.image ? (
            <img src={f.image} alt="" className="h-full w-full rounded-full bg-white object-cover" />
          ) : (
            <span className="block h-full w-full rounded-full bg-stage" />
          )}
        </motion.div>
      ))}
    </>
  );
}

export function SoundToggle({ inMenu = false }: { inMenu?: boolean }) {
  const [on, setOn] = useState(soundEnabled);
  return (
    <button
      type="button"
      onClick={() => {
        setSound(!on);
        setOn(!on);
      }}
      aria-pressed={on}
      aria-label={on ? 'Turn sound effects off' : 'Turn sound effects on'}
      className={
        inMenu
          ? 'wrap flex w-full cursor-pointer items-center gap-2 py-3 text-left font-medium'
          : 'fixed bottom-5 left-4 z-40 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-stage text-white shadow-lg sm:flex'
      }
    >
      {on ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      {inMenu && (on ? 'Sound effects: on' : 'Sound effects: off')}
    </button>
  );
}

/* ---------------- Fly through the letters, into the drop ---------------- */

function CargoPlane() {
  return (
    <svg viewBox="0 0 400 130" aria-hidden="true" className="w-full">
      <path d="M20 62 Q28 46 70 46 L300 46 L352 6 L378 6 L358 58 L380 64 Q370 82 320 82 L70 82 Q26 80 20 62Z" fill="#1b2130" />
      <path d="M150 58 L232 58 L196 122 L170 122Z" fill="#111622" />
      <path d="M318 56 L392 48 L396 56 L330 70Z" fill="#111622" />
      {[176, 196].map((x) => (
        <ellipse key={x} cx={x} cy={x - 80} rx="22" ry="8" fill="#0b0e16" />
      ))}
      <path d="M34 60 Q40 52 62 52 L62 62Z" fill="#8fd0ff" />
    </svg>
  );
}

export function FlyThrough() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const zoom = useTransform(scrollYProgress, [0, 0.3, 0.62], [1, 3, 28]);
  const cover = useTransform(scrollYProgress, [0.45, 0.62], [1, 0]);
  const sky = useTransform(scrollYProgress, [0, 1], [1.35, 1]);
  const planeX = useTransform(scrollYProgress, [0.45, 1], ['110vw', '-60vw']);
  const crateY = useTransform(scrollYProgress, [0.68, 1], ['0vh', '70vh']);
  const crateShow = useTransform(scrollYProgress, [0.66, 0.7], [0, 1]);
  const line = useTransform(scrollYProgress, [0.6, 0.72], [0, 1]);

  if (reduced) return null;

  return (
    <section ref={ref} data-chapter="Drop in now" style={{ height: '320vh' }} className="bg-black text-white">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <motion.img
          src={ASSET_IMAGES.goldenShowcase}
          alt=""
          style={{ scale: sky }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <motion.div style={{ x: planeX }} className="absolute left-0 top-[12%] w-[70vw] max-w-2xl sm:w-[45vw]">
          <CargoPlane />
        </motion.div>

        <motion.div
          style={{ y: crateY, opacity: crateShow }}
          className="absolute left-1/2 top-[20%] -ml-10 w-20"
          aria-hidden="true"
        >
          <svg viewBox="0 0 80 120" className="w-full">
            <path d="M4 34 C4 -8 76 -8 76 34 Q58 24 40 34 Q22 24 4 34Z" fill="#2456c9" />
            <path d="M4 34 L24 78 M40 34 L40 78 M76 34 L56 78" stroke="#e5e9f2" fill="none" />
            <rect x="20" y="76" width="40" height="34" fill="#b93227" stroke="#5c1a14" strokeWidth="4" />
            <rect x="18" y="72" width="44" height="10" fill="#2456c9" />
          </svg>
        </motion.div>

        <motion.p
          style={{ opacity: line }}
          className="story-title absolute inset-x-0 bottom-10 px-4 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
        >
          Your supply is on the way
        </motion.p>

        {/* Black with white lettering, multiplied: the art shows only through the letters. */}
        <motion.div
          style={{ opacity: cover }}
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-black mix-blend-multiply"
        >
          <motion.span
            style={{ scale: zoom }}
            className="whitespace-nowrap font-display text-[26vw] font-bold uppercase italic leading-none text-white"
          >
            Drop in
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
