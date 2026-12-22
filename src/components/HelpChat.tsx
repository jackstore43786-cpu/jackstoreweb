import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getDiscountedPrice } from '../utils/format';
import { EASE } from './Motion';

type Topic = 'prices' | 'pay' | 'delivery' | 'safety' | 'human';
type Message = { from: 'bot' | 'you'; text: string; action?: 'shop' | 'support' | 'whatsapp' };

const QUICK: Array<{ topic: Topic; label: string }> = [
  { topic: 'prices', label: 'UC prices' },
  { topic: 'pay', label: 'How to pay' },
  { topic: 'delivery', label: 'Delivery time' },
  { topic: 'safety', label: 'Is it safe?' },
  { topic: 'human', label: 'Talk to a person' },
];

const match = (text: string): Topic => {
  const t = text.toLowerCase();
  if (/pric|rate|cost|uc|how much/.test(t)) return 'prices';
  if (/pay|easypaisa|jazz|bank|tid/.test(t)) return 'pay';
  if (/deliver|when|long|time|ship/.test(t)) return 'delivery';
  if (/safe|password|otp|ban|scam|legit/.test(t)) return 'safety';
  return 'human';
};

/** A scripted helper: it matches keywords and says so. No AI behind it. */
export function HelpChat() {
  const { state, setActiveView, setCatalogCategory } = useStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { from: 'bot', text: 'Hi. I’m an automated helper with ready-made answers. What do you need?' },
  ]);
  const end = useRef<HTMLDivElement>(null);
  const [tucked, setTucked] = useState(false);

  // On phones the button steps aside while you scroll down, so it never sits on a price.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 6) return;
      setTucked(now > last && now > 200);
      last = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, open]);

  const answer = (topic: Topic): Message => {
    switch (topic) {
      case 'prices': {
        const uc = state.products.filter(
          (p) => p.categorySlug === 'pubg-uc-gift-cards' && p.approvalStatus === 'approved'
        );
        return {
          from: 'bot',
          action: 'shop',
          text: uc
            .map((p) => `${p.title}: ${formatPkr(getDiscountedPrice(p.pricePkr, p.discountPercent))}`)
            .join('\n'),
        };
      }
      case 'pay':
        return {
          from: 'bot',
          text: 'Add items to your cart and check out. Choose Easypaisa, JazzCash, bank transfer or card, pay, then enter the transaction ID.',
        };
      case 'delivery':
        return {
          from: 'bot',
          text: 'Codes appear in your account once the payment is checked. Gear ships by courier in 2 to 4 working days.',
        };
      case 'safety':
        return {
          from: 'bot',
          text: 'We never ask for your game password, OTP or recovery code. In-game gifts only need your numeric Player UID.',
        };
      default:
        return { from: 'bot', action: 'whatsapp', text: 'Message us on WhatsApp or open a support ticket.' };
    }
  };

  const ask = (text: string, topic: Topic) => {
    setMessages((m) => [...m, { from: 'you', text }, answer(topic)]);
    setDraft('');
  };

  const go = (view: 'catalog' | 'support') => {
    if (view === 'catalog') setCatalogCategory('pubg-uc-gift-cards');
    setActiveView(view);
    setOpen(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Help chat"
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="fixed bottom-24 right-4 z-40 flex h-[28rem] max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
          >
            <p className="bg-stage px-4 py-3 font-display text-xl font-bold text-white">Quick help</p>
            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 ${
                    m.from === 'you' ? 'ml-auto bg-accent text-on-accent' : 'bg-surface-2'
                  }`}
                >
                  {m.text}
                  {m.action === 'shop' && (
                    <button type="button" onClick={() => go('catalog')} className="btn btn-quiet mt-2 w-full py-1.5">
                      Shop UC
                    </button>
                  )}
                  {m.action === 'whatsapp' && (
                    <span className="mt-2 flex gap-2">
                      <a
                        href={`https://wa.me/${state.settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-quiet py-1.5"
                      >
                        WhatsApp
                      </a>
                      <button type="button" onClick={() => go('support')} className="btn btn-quiet py-1.5">
                        Ticket
                      </button>
                    </span>
                  )}
                </motion.div>
              ))}
              <div ref={end} />
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-line p-2">
              {QUICK.map((q) => (
                <button
                  key={q.topic}
                  type="button"
                  onClick={() => ask(q.label, q.topic)}
                  className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-accent hover:text-accent"
                >
                  {q.label}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) ask(draft.trim(), match(draft));
              }}
              className="flex gap-2 border-t border-line p-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Your question"
                placeholder="Type a question"
                className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 text-sm"
              />
              <button type="submit" aria-label="Send" className="btn btn-primary px-3">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close help chat' : 'Open help chat'}
        aria-expanded={open}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 }}
        className={`fixed bottom-4 right-4 z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-sunset text-[#1c0d05] shadow-lg transition-[translate,opacity] duration-300 sm:bottom-5 sm:h-14 sm:w-14 ${
          tucked && !open ? 'max-sm:pointer-events-none max-sm:translate-y-24 max-sm:opacity-0' : ''
        }`}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>
    </>
  );
}
