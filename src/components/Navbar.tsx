import { useEffect, useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { SoundToggle } from './Effects';
import { useStore } from '../context/StoreContext';
import type { ActiveView } from '../types/marketplace';

// Admin is reached from the footer; shoppers don't need it here.
const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'catalog', label: 'Shop' },
  { id: 'seller', label: 'Sell' },
  { id: 'support', label: 'Support' },
  { id: 'account', label: 'Account' },
];

export function Navbar() {
  const { activeView, setActiveView, cartCount, setIsCartOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const navigate = (view: ActiveView) => {
    setActiveView(view);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('jgs_theme', next ? 'dark' : 'light');
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
    setDark(next);
  };

  const icon = 'btn btn-quiet h-10 w-10 px-0 py-0';

  return (
    <header
      className={`sticky top-0 z-40 border-b border-line bg-surface transition-shadow ${
        scrolled ? 'shadow-lg shadow-black/25' : ''
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="cursor-pointer whitespace-nowrap font-display text-2xl font-bold"
        >
          Jack Gaming Store
        </button>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={activeView === item.id ? 'page' : undefined}
              className={`cursor-pointer border-b-2 py-1 font-medium ${
                activeView === item.id ? 'border-accent text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            className={icon}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Cart, ${cartCount} items`}
            data-cart
            className="btn btn-primary h-10 px-3"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className={`${icon} md:hidden`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-line py-2 md:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`wrap block w-full cursor-pointer py-3 text-left font-medium ${
                activeView === item.id ? 'text-accent' : 'text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
          <SoundToggle inMenu />
        </nav>
      )}
    </header>
  );
}
