import { motion } from 'framer-motion';
import { EASE } from './Motion';
import { useStore } from '../context/StoreContext';
import type { ActiveView } from '../types/marketplace';

export function Footer() {
  const { setActiveView, setCatalogCategory, setCatalogSearch, state } = useStore();

  const go = (view: ActiveView, categorySlug?: string) => {
    if (categorySlug) {
      setCatalogCategory(categorySlug);
      setCatalogSearch('');
    }
    setActiveView(view);
    window.scrollTo({ top: 0 });
  };

  const link = 'cursor-pointer text-left hover:text-ink hover:underline';

  return (
    <footer className="overflow-hidden border-t-4 border-accent bg-bg text-sm text-muted">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-bold text-ink">Jack Gaming Store</p>
          <p className="mt-2 max-w-sm leading-relaxed">
            PUBG UC, vouchers, gift cards and gaming gear in Pakistani rupees.
          </p>
        </div>

        <ul className="space-y-2">
          {state.categories
            .filter((c) => c.isActive)
            .map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => go('catalog', c.slug)} className={link}>
                  {c.name}
                </button>
              </li>
            ))}
        </ul>

        <ul className="space-y-2">
          {(
            [
              ['account', 'My account'],
              ['seller', 'Sell with us'],
              ['support', 'Support and refunds'],
              ['admin', 'Admin'],
            ] as const
          ).map(([view, label]) => (
            <li key={view}>
              <button type="button" onClick={() => go(view)} className={link}>
                {label}
              </button>
            </li>
          ))}
          <li>
            <a
              href={`https://wa.me/${state.settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              WhatsApp
            </a>
          </li>
        </ul>
      </div>
      {/* Wordmark sized to the viewport so it never clips */}
      <svg viewBox="0 0 1000 150" aria-hidden="true" className="wrap block w-full">
        <motion.text
          x="0"
          y="128"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          className="fill-ink font-display font-bold"
          fontSize="150"
          initial={{ opacity: 0, y: 188 }}
          whileInView={{ opacity: 1, y: 128 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          Jack Gaming Store
        </motion.text>
      </svg>
      <p className="wrap border-t border-line py-4 pl-16 pr-24">© {new Date().getFullYear()} Jack Gaming Store</p>
    </footer>
  );
}
