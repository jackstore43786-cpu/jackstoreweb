import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { formatPkr, getDiscountedPrice } from '../utils/format';
import { CountUp, EASE, Reveal, RiseLine } from './Motion';
import { AddButton } from './Detail';
import { ProductCard } from './ProductCard';
import { ChapterDots, OrderChapter, PlansChapter, TrapChapter } from './Story';
import { FlyThrough } from './Effects';
import { AirDrop, BudgetBuilder, INTRO_DELAY, ShowcaseWall } from './Wow';
import { Kinetic, Ribbons } from './Elite';

type ShopTab = 'featured' | 'best_sellers' | 'offers';

const TABS: Array<{ id: ShopTab; label: string }> = [
  { id: 'featured', label: 'Featured' },
  { id: 'best_sellers', label: 'Best sellers' },
  { id: 'offers', label: 'On sale' },
];

/** Collection plans get their own section, listed in price order. */
const PLAN_IDS = ['prod-14', 'prod-17', 'prod-18', 'prod-16', 'prod-15'];
const RATE_IDS = ['prod-1', 'prod-2', 'prod-3', 'prod-4', 'prod-5', 'prod-6', 'prod-7'];

export function HomePage() {
  const { state, addToCart, setActiveView, setCatalogCategory, setCatalogSearch, setSelectedProductId } =
    useStore();

  const [bannerVisible, setBannerVisible] = useState(true);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<ShopTab>('featured');

  const heroRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea, select');
      if (e.key !== '/' || typing) return;
      e.preventDefault();
      window.scrollTo({ top: 0 });
      searchRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const artY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const textFade = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);
  const artScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);

  const approved = state.products.filter((p) => p.approvalStatus === 'approved');
  const byIds = (ids: string[]) =>
    ids.map((id) => approved.find((p) => p.id === id)).filter((p) => p !== undefined);

  const rates = byIds(RATE_IDS);
  const plans = byIds(PLAN_IDS);
  const pool = approved.filter((p) => !PLAN_IDS.includes(p.id));
  const shown = (
    tab === 'featured'
      ? pool.filter((p) => p.isFeatured)
      : tab === 'best_sellers'
        ? [...pool].sort((a, b) => b.salesCount - a.salesCount)
        : pool.filter((p) => p.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent)
  ).slice(0, 8);

  const openCatalog = (slug: string, search = '') => {
    setCatalogCategory(slug);
    setCatalogSearch(search);
    setActiveView('catalog');
    window.scrollTo({ top: 0 });
  };

  const price = (p: (typeof approved)[number]) =>
    formatPkr(getDiscountedPrice(p.pricePkr, p.discountPercent));

  // The headline is editable in Admin: break after its first comma, else halfway.
  const headline = state.settings.heroHeadline;
  const words = headline.split(' ');
  const comma = words.findIndex((w) => w.endsWith(','));
  const cut = comma >= 0 ? comma + 1 : Math.ceil(words.length / 2);

  return (
    <div>
      {bannerVisible && state.settings.announcementBanner && (
        <div className="bg-sunset text-sm font-semibold text-[#1c0d05]">
          <div className="wrap flex items-center justify-between gap-3 py-2">
            <p>{state.settings.announcementBanner}</p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement"
              className="shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero: full-bleed in-game art */}
      <section ref={heroRef} data-chapter="Start" className="relative isolate overflow-hidden bg-stage text-white">
        <motion.div style={{ y: artY, scale: artScale }} className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[64%]">
          <motion.img
            src={ASSET_IMAGES.goldenShowcase}
            alt=""
            initial={{ scale: 1.18, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stage via-stage/70 to-stage/20 lg:bg-gradient-to-r lg:via-stage/25 lg:to-transparent" />
        </motion.div>

        <motion.div
          style={{ y: textY, opacity: textFade }}
          className="wrap flex min-h-[calc(100svh-11rem)] flex-col justify-end py-10 lg:justify-center"
        >
          <h1 className="max-w-2xl text-6xl font-bold uppercase italic leading-[0.92] sm:text-7xl lg:text-8xl">
            <RiseLine delay={INTRO_DELAY + 0.15}>{words.slice(0, cut).join(' ')}</RiseLine>
            <RiseLine delay={INTRO_DELAY + 0.3}>
              <span className="text-sunset">{words.slice(cut).join(' ')}</span>
            </RiseLine>
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: INTRO_DELAY + 0.55, ease: EASE }}
          >
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/80">
              {state.settings.heroSubheadline}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                openCatalog('all', query);
              }}
              className="mt-8 flex max-w-md gap-2"
            >
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Search products</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b6270]" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search UC, vouchers, triggers"
                  aria-keyshortcuts="/"
                  className="h-13 w-full rounded-md bg-white pl-9 pr-3 text-base text-[#14171c] placeholder:text-[#5b6270]"
                />
              </label>
              <button type="submit" className="btn btn-sunset cut h-13 px-6">
                Search <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        </motion.div>

        {/* Live price ticker */}
        <div className="marquee overflow-hidden border-t border-white/15 bg-black/40 py-3">
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden={copy === 1} className="flex">
                {rates.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    tabIndex={copy === 1 ? -1 : 0}
                    onClick={() => setSelectedProductId(p.id)}
                    className="mx-6 flex cursor-pointer items-baseline gap-3 whitespace-nowrap"
                  >
                    <span className="text-white/70">{p.title}</span>
                    <span className="font-display text-xl font-bold text-sunset tabular-nums">{price(p)}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <FlyThrough />
      <AirDrop />
      <TrapChapter />
      <OrderChapter />
      {plans.length > 0 && <PlansChapter plans={plans} onOpen={setSelectedProductId} />}

      <Ribbons />

      <BudgetBuilder />

      {/* Chapter: the price list */}
      <section data-chapter="Prices" className="wrap grid gap-10 py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <Reveal>
          <Kinetic>Today’s prices</Kinetic>
          <p className="mt-3 max-w-sm text-muted">
            Add straight from the list. Prices include any discount running now.
          </p>
          <dl className="mt-10 grid grid-cols-3 gap-4">
            {[
              [approved.length, 'products live'],
              [state.categories.filter((c) => c.isActive).length, 'categories'],
              [plans.length, 'collection plans'],
            ].map(([n, label]) => (
              <div key={label} className="border-t-4 border-accent pt-3">
                <dd className="font-display text-5xl font-bold">
                  <CountUp to={n as number} />
                </dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <ul className="cut min-w-0 overflow-hidden border border-line bg-surface">
          {rates.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.07, ease: EASE }}
              className="row-hover flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
            >
              <button
                type="button"
                onClick={() => setSelectedProductId(p.id)}
                className="min-w-0 flex-1 cursor-pointer text-left font-medium leading-snug"
              >
                {p.title}
              </button>
              <span className="whitespace-nowrap font-display text-xl font-bold tabular-nums">{price(p)}</span>
              <AddButton
                disabled={p.stock < 1}
                onAdd={() => addToCart(p.id, 1, false)}
                ariaLabel={`Add ${p.title} to cart`}
                className="btn btn-sunset cut px-4 py-1.5"
              />
            </motion.li>
          ))}
        </ul>
      </section>

      <section data-chapter="Shop" className="wrap py-20">
        <Reveal className="flex flex-wrap items-center justify-between gap-4">
          <Kinetic>Shop</Kinetic>
          <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${
                  tab === t.id ? 'text-on-accent' : 'text-muted hover:text-ink'
                }`}
              >
                {tab === t.id && (
                  <motion.span layoutId="shop-tab" className="absolute inset-0 rounded-full bg-accent" />
                )}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {state.categories
            .filter((c) => c.isActive)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openCatalog(c.slug)}
                className="cursor-pointer text-muted underline decoration-line underline-offset-4 hover:text-accent"
              >
                {c.name}
              </button>
            ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((product, i) => (
            <div key={`${tab}-${product.id}`}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      <ShowcaseWall />

      {/* Last chapter: the promise, then the way in */}
      <section data-chapter="Drop in" className="relative isolate overflow-hidden bg-stage text-white">
        <img
          src={ASSET_IMAGES.premiumShowcase}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-stage via-stage/70 to-stage/30" />
        <Reveal className="wrap py-28 text-center">
          <Kinetic className="mx-auto max-w-3xl">
            Ready to drop in? <span className="text-sunset">Keep your password to yourself.</span>
          </Kinetic>
          <ul className="mx-auto mt-10 grid max-w-4xl gap-4 text-left sm:grid-cols-3">
            {[
              ['Checked payments', 'An order is paid only after your transaction ID is matched.'],
              ['Refund requests', 'Something wrong with an order? Open a refund request in Support.'],
              ['A way to reach us', 'WhatsApp or a support ticket, with your order number.'],
            ].map(([title, text]) => (
              <li key={title} className="cut border border-white/15 bg-black/55 p-5">
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className="mt-1 text-sm text-white/70">{text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => openCatalog('all')} className="btn btn-sunset cut px-8 py-4 text-lg">
              Shop now <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveView('support')}
              className="btn cut border border-white/30 px-8 py-4 text-lg text-white hover:bg-white/10"
            >
              Ask support
            </button>
          </div>
        </Reveal>
      </section>
      <ChapterDots />
    </div>
  );
}
