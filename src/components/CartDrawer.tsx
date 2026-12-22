import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Lock, Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order, PaymentMethod } from '../types/marketplace';
import { formatPkr, getDiscountedPrice } from '../utils/format';
import { ProductImage } from './ProductImage';
import { CopyButton, useOverlay } from './Detail';

const PAYMENT_INSTRUCTIONS: Record<PaymentMethod, { label: string; account: string; hint: string }> = {
  Easypaisa: {
    label: 'Easypaisa Merchant Account',
    account: '0345-8820194 · Jack Gaming Store',
    hint: 'Transfer exact PKR total via Easypaisa App and enter the 10-digit TID below.',
  },
  JazzCash: {
    label: 'JazzCash Business Wallet',
    account: '0300-9914201 · Jack Gaming Store',
    hint: 'Send exact PKR total via JazzCash App and enter your Transaction Reference ID.',
  },
  'Bank Transfer': {
    label: 'Meezan Bank IBFT / Raast',
    account: 'PK42 MEZN 0002 1101 0489 2101 · Jack Gaming Store',
    hint: 'Transfer via Raast or IBFT and submit the Bank STAN / Reference ID.',
  },
  'Card Gateway': {
    label: 'Verified Pakistani Card Gateway (PayFast / Alfa)',
    account: 'Gateway Checkout Token · PKR Settlement',
    hint: 'Enter your gateway authorization reference after card confirmation.',
  },
};

export function CartDrawer() {
  const {
    state,
    currentUser,
    isCartOpen,
    setIsCartOpen,
    cartSubtotalPkr,
    updateCartQuantity,
    removeFromCart,
    validatePromo,
    placeOrder,
    submitPaymentReference,
    setActiveView,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'payment'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoDiscountPkr, setPromoDiscountPkr] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');

  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [playerUid, setPlayerUid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Easypaisa');
  const [notes, setNotes] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerEmail((prev) => prev || currentUser.email);
      setCustomerPhone((prev) => prev || currentUser.phone);
    }
  }, [currentUser]);

  useEffect(() => {
    if (appliedPromoCode) {
      const check = validatePromo(appliedPromoCode, cartSubtotalPkr);
      if (check.ok && check.data) {
        setPromoDiscountPkr(check.data.discountPkr);
      } else {
        setAppliedPromoCode('');
        setPromoDiscountPkr(0);
      }
    }
  }, [cartSubtotalPkr, appliedPromoCode, validatePromo]);

  useOverlay(isCartOpen, () => closeAndReset());

  const cartLines = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const requiresUid = cartLines.some((line) => line.product.requiresPlayerUid);
  const finalTotalPkr = Math.max(0, cartSubtotalPkr - promoDiscountPkr);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoMessage('');
    const res = validatePromo(promoInput, cartSubtotalPkr);
    if (!res.ok || !res.data) {
      setAppliedPromoCode('');
      setPromoDiscountPkr(0);
      setPromoMessage(res.error || 'Invalid promo code.');
      return;
    }
    setAppliedPromoCode(res.data.promo.code);
    setPromoDiscountPkr(res.data.discountPkr);
    setPromoMessage(`Applied ${res.data.promo.code}: -${formatPkr(res.data.discountPkr)}`);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    const res = placeOrder({
      customerName,
      customerEmail,
      customerPhone,
      playerUid,
      paymentMethod,
      promoCode: appliedPromoCode,
      notes,
    });
    if (!res.ok || !res.data) {
      setCheckoutError(res.error || 'Could not place order.');
      return;
    }
    setCreatedOrder(res.data);
    setTransactionRef('');
    setStep('payment');
  };

  const handleSubmitTid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder) return;
    setPaymentError('');
    const res = submitPaymentReference(createdOrder.orderNumber, transactionRef);
    if (!res.ok || !res.data) {
      setPaymentError(res.error || 'Invalid reference ID.');
      return;
    }
    setCreatedOrder(res.data);
  };

  const closeAndReset = () => {
    setIsCartOpen(false);
    if (step === 'payment') {
      setStep('cart');
      setCreatedOrder(null);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          data-lenis-prevent
          onClick={(e) => e.target === e.currentTarget && closeAndReset()} className="fixed inset-0 z-50 flex justify-end bg-black/75 ">
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-lg flex-col border-l border-line bg-surface"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div className="flex items-center gap-2">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    aria-label="Back to cart"
                    className="mr-1 rounded-lg p-1.5 text-muted hover:text-ink cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="font-display text-lg font-bold text-ink">
                  {step === 'cart' && 'Shopping Cart'}
                  {step === 'checkout' && 'Checkout'}
                  {step === 'payment' && 'Payment'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAndReset}
                aria-label="Close cart drawer"
                className="rounded-lg border border-line p-1.5 text-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step 1: Cart */}
            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {cartLines.length === 0 ? (
                    <div className="py-16 text-center">
                      <p className="font-display text-base font-semibold text-ink">Your cart is empty</p>
                      <p className="mt-1 text-xs text-muted">
                        Browse UC gift cards, vouchers, and accessories priced in PKR.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCartOpen(false);
                          setActiveView('catalog');
                        }}
                        className="mt-5 rounded-lg bg-accent text-on-accent px-5 py-2.5 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
                      >
                        Browse Catalog
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartLines.map(({ product, quantity }) => {
                        const unit = getDiscountedPrice(product.pricePkr, product.discountPercent);
                        return (
                          <div
                            key={product.id}
                            className="flex gap-4 rounded-lg border border-line bg-surface p-3.5"
                          >
                            <ProductImage
                              src={product.imageUrl}
                              alt={product.title}
                              className="h-20 w-24 rounded-lg object-cover shrink-0"
                            />
                            <div className="flex flex-1 flex-col justify-between min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold text-ink line-clamp-2">{product.title}</h3>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(product.id)}
                                  aria-label={`Remove ${product.title}`}
                                  className="text-muted hover:text-bad cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <div className="inline-flex items-center rounded-lg border border-line bg-bg">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                                    className="px-2.5 py-1 text-ink hover:text-ink cursor-pointer"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="px-2.5 font-mono text-xs text-ink tabular-nums">{quantity}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(product.id, quantity + 1)}
                                    className="px-2.5 py-1 text-ink hover:text-ink cursor-pointer"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                                  {formatPkr(unit * quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {cartLines.length > 0 && (
                  <div className="border-t border-line bg-surface px-6 py-5">
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. JACK10, PUBG200)"
                        className="h-10 flex-1 rounded-lg border border-line bg-bg px-3 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-line px-4 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoMessage && (
                      <p className={`mt-2 text-xs ${appliedPromoCode ? 'text-ok' : 'text-bad'}`}>
                        {promoMessage}
                      </p>
                    )}

                    <div className="mt-4 space-y-1.5 text-xs">
                      <div className="flex justify-between text-muted">
                        <span>Subtotal</span>
                        <span className="font-mono text-ink tabular-nums">{formatPkr(cartSubtotalPkr)}</span>
                      </div>
                      {promoDiscountPkr > 0 && (
                        <div className="flex justify-between text-ok">
                          <span>Discount ({appliedPromoCode})</span>
                          <span className="font-mono tabular-nums">-{formatPkr(promoDiscountPkr)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ink">
                        <span>Total Payable</span>
                        <span className="font-mono tabular-nums">{formatPkr(finalTotalPkr)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="mt-4 w-full rounded-lg bg-accent text-on-accent hover:bg-accent-strong py-3 text-sm font-semibold cursor-pointer"
                    >
                      Checkout
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout */}
            {step === 'checkout' && (
              <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                <div className="rounded-lg border border-accent/25 bg-accent/[0.06] p-3.5 text-xs text-ink">
                  <div className="flex items-center gap-2 font-semibold text-accent">
                    <Lock className="h-4 w-4" /> Account Safety Notice
                  </div>
                  <p className="mt-1 text-muted">
                    Never enter a PUBG password, OTP, or recovery code. Gift cards require zero game credentials.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">Full Name</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-ink">Email Address</label>
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink">Pakistani Mobile (+92)</label>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">
                    Numeric PUBG Player UID {requiresUid ? '(Required for Popularity Pack)' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={playerUid}
                    onChange={(e) => setPlayerUid(e.target.value)}
                    placeholder="e.g. 5194827361 (numeric ID only)"
                    className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-2">Payment method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Easypaisa', 'JazzCash', 'Bank Transfer', 'Card Gateway'] as PaymentMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                          paymentMethod === method
                            ? 'border-accent bg-accent/15 text-ink'
                            : 'border-line bg-surface text-muted hover:text-ink'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-line bg-surface p-3.5 text-xs">
                  <p className="font-semibold text-ink">{PAYMENT_INSTRUCTIONS[paymentMethod].label}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 font-mono text-accent">{PAYMENT_INSTRUCTIONS[paymentMethod].account}</p>
                    {paymentMethod !== 'Card Gateway' && (
                      <CopyButton
                        value={PAYMENT_INSTRUCTIONS[paymentMethod].account.split(' · ')[0]}
                        label="Copy account number"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-muted">{PAYMENT_INSTRUCTIONS[paymentMethod].hint}</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">Delivery / Courier Notes (Optional)</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="City/address for physical gear or delivery note"
                    className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                {checkoutError && <p className="text-xs text-bad">{checkoutError}</p>}

                <div className="border-t border-line pt-4">
                  <div className="flex justify-between text-sm font-bold text-ink mb-3">
                    <span>Order Total</span>
                    <span className="font-mono tabular-nums">{formatPkr(finalTotalPkr)}</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-accent text-on-accent hover:bg-accent-strong py-3 text-sm font-semibold cursor-pointer"
                  >
                    Create Order &amp; Proceed to Payment
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Order Created & Submit Transaction Reference */}
            {step === 'payment' && createdOrder && (
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                <div className="rounded-lg border border-line bg-surface p-4">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Order ID</span>
                    <span className="font-mono text-sm font-bold text-ink tabular-nums">
                      {createdOrder.orderNumber}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>Order Status</span>
                    <span className="font-semibold text-accent">{createdOrder.status}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>Payment Status</span>
                    <span className="text-ink">{createdOrder.paymentStatus}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>Amount Due</span>
                    <span className="font-mono font-bold text-ink tabular-nums">
                      {formatPkr(createdOrder.totalPkr)}
                    </span>
                  </div>
                </div>

                {createdOrder.status === 'Pending' ? (
                  <form onSubmit={handleSubmitTid} className="space-y-4 rounded-lg border border-line bg-surface p-4">
                    <h3 className="text-sm font-semibold text-ink">
                      Submit {createdOrder.paymentMethod} Transaction Reference
                    </h3>
                    <p className="text-xs text-muted">
                      Send <strong className="text-ink">{formatPkr(createdOrder.totalPkr)}</strong> to{' '}
                      <span className="font-mono text-accent">
                        {PAYMENT_INSTRUCTIONS[createdOrder.paymentMethod].account}
                      </span>{' '}
                      and enter your Transaction ID (TID) below.
                    </p>
                    <input
                      required
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="e.g. EP-8829104421 or JC-44291820"
                      className="h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                    {paymentError && <p className="text-xs text-bad">{paymentError}</p>}
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-accent text-on-accent hover:bg-accent-strong py-2.5 text-sm font-semibold cursor-pointer"
                    >
                      Submit Reference for Verification
                    </button>
                  </form>
                ) : (
                  <div className="rounded-lg border border-accent/30 bg-accent/10 p-4 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-accent">
                      <CheckCircle2 className="h-4 w-4" /> Reference Logged: {createdOrder.transactionRef}
                    </div>
                    <p className="mt-2 leading-relaxed text-ink">
                      Your order is now in <strong className="text-ink">Payment Processing</strong>. Per Jack Gaming
                      Store security policy, orders are never marked paid solely from a customer upload—our settlement
                      ledger verifies every reference before confirming fulfillment.
                    </p>
                  </div>
                )}

                <div className="rounded-lg border border-line bg-surface p-4 text-xs text-muted">
                  <div className="flex items-center gap-2 font-semibold text-ink">
                    <ShieldCheck className="h-4 w-4 text-accent" />
                    Track or Verify in Account / Admin
                  </div>
                  <p className="mt-1">
                    You can inspect this order in <strong className="text-ink">Account → My Orders</strong>, or switch
                    to the <strong className="text-ink">Admin</strong> role to reconcile trusted gateway records.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeAndReset();
                    setActiveView('account');
                  }}
                  className="w-full rounded-lg border border-line bg-surface-2 py-2.5 text-xs font-semibold text-ink hover:bg-surface-2 cursor-pointer"
                >
                  View Order in Customer Dashboard
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
