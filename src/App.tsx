import { useEffect } from 'react';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CircleCheck } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { CatalogPage } from './components/CatalogPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { SellerDashboard } from './components/SellerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { SupportPage } from './components/SupportPage';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { Footer } from './components/Footer';
import { Intro } from './components/Wow';
import { CartFlight, SoundToggle } from './components/Effects';
import { BackToTop } from './components/Detail';
import { HelpChat } from './components/HelpChat';
import { PageWipe, ScrollProgress, useSmoothScroll } from './components/Motion';

const PAGE_NAMES = {
  home: 'Home',
  catalog: 'Shop',
  account: 'Account',
  seller: 'Sell',
  admin: 'Admin',
  support: 'Support',
};

function MarketplaceShell() {
  const { activeView, toastMessage } = useStore();

  useSmoothScroll();
  useEffect(() => {
    document.title =
      activeView === 'home'
        ? 'Jack Gaming Store | PUBG UC and vouchers in PKR'
        : `${PAGE_NAMES[activeView]} | Jack Gaming Store`;
  }, [activeView]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <Intro />
      <ScrollProgress />
      <PageWipe view={activeView} label={PAGE_NAMES[activeView]} />
      <Navbar />

      <main className="flex-1">
        {activeView === 'home' && <HomePage />}
        {activeView === 'catalog' && <CatalogPage />}
        {activeView === 'account' && <CustomerDashboard />}
        {activeView === 'seller' && <SellerDashboard />}
        {activeView === 'admin' && <AdminDashboard />}
        {activeView === 'support' && <SupportPage />}
      </main>

      <Footer />
      <CartDrawer />
      <ProductDetailModal />
      <HelpChat />
      <CartFlight />
      <SoundToggle />
      <BackToTop />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-4 right-4 sm:bottom-5 sm:left-20 sm:right-24 z-50 overflow-hidden rounded-lg border border-line bg-surface text-sm font-medium text-ink shadow-xl sm:left-auto"
          >
            <span className="flex items-center gap-2 px-4 py-3">
              <CircleCheck className="h-4 w-4 shrink-0 text-ok" />
              {toastMessage}
            </span>
            <motion.span
              key={toastMessage}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3, ease: 'linear' }}
              className="bg-sunset block h-0.5 origin-left"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <MarketplaceShell />
      </StoreProvider>
    </MotionConfig>
  );
}
