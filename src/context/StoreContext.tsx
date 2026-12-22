import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ASSET_IMAGES,
  INITIAL_CATEGORIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_RECORDS,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_TICKETS,
  INITIAL_USERS,
  INITIAL_WITHDRAWALS,
} from '../data/seedData';
import type {
  ActiveView,
  ApprovalStatus,
  CartItem,
  Category,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PayoutMethod,
  Product,
  Promotion,
  Review,
  SellerStatus,
  SiteSettings,
  SupportTicket,
  TrustedPaymentRecord,
  UserAccount,
  Withdrawal,
} from '../types/marketplace';
import { containsSensitiveAccountTerms, getDiscountedPrice } from '../utils/format';

const STORAGE_KEY = 'jack_gaming_store_v3';

interface PersistedState {
  users: UserAccount[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  promotions: Promotion[];
  orders: Order[];
  paymentRecords: TrustedPaymentRecord[];
  withdrawals: Withdrawal[];
  notifications: NotificationItem[];
  tickets: SupportTicket[];
  settings: SiteSettings;
  savedByUser: Record<string, string[]>;
  cart: CartItem[];
  currentUserId: string | null;
}

function createInitialState(): PersistedState {
  return {
    users: INITIAL_USERS,
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    reviews: INITIAL_REVIEWS,
    promotions: INITIAL_PROMOTIONS,
    orders: INITIAL_ORDERS,
    paymentRecords: INITIAL_PAYMENT_RECORDS,
    withdrawals: INITIAL_WITHDRAWALS,
    notifications: INITIAL_NOTIFICATIONS,
    tickets: INITIAL_TICKETS,
    settings: INITIAL_SETTINGS,
    savedByUser: {
      'usr-customer-1': ['prod-1', 'prod-10'],
    },
    cart: [{ productId: 'prod-1', quantity: 1 }],
    currentUserId: 'usr-customer-1',
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fallback = createInitialState();
    const loadedProducts = parsed.products?.length ? parsed.products : fallback.products;
    const migratedProducts = loadedProducts.map((p) => {
      let next = p;
      if (next.imageUrl === '/src/assets/images/product_uc_giftcard_1797539672636.jpg') {
        next = { ...next, imageUrl: ASSET_IMAGES.uc };
      }
      if (
        (next.id === 'prod-4' || next.id === 'prod-5') &&
        next.imageUrl === '/src/assets/images/product_gaming_voucher_1797539673116.jpg'
      ) {
        next = { ...next, imageUrl: ASSET_IMAGES.royalePass };
      }
      if (next.imageUrl === '/src/assets/images/product_popularity_trophy_1797539674422.jpg') {
        next = { ...next, imageUrl: ASSET_IMAGES.popularity };
      }
      if (next.id === 'prod-6' && next.pricePkr === 1650 && next.discountPercent === 15) {
        next = { ...next, pricePkr: 150, discountPercent: 0, isFeatured: true };
      }
      if (next.id === 'prod-7' && next.pricePkr === 7600 && next.discountPercent === 10) {
        next = {
          ...next,
          title: '50,000 Authorized Popularity Gift Pack',
          pricePkr: 950,
          discountPercent: 0,
          isFeatured: true,
        };
      }
      if (
        next.id === 'prod-14' &&
        (next.priceRangeLabel === 'PKR 15,000 – 10,000,000' ||
          next.priceRangeLabel === 'PKR 10,000 – 5,000,000' ||
          next.title.includes('0–200') ||
          next.title.includes('Level 52') ||
          next.title.includes('50–100'))
      ) {
        next = {
          ...next,
          slug: 'low-budget-deal-under-45k',
          title: 'Low Budget Deal Under 45K',
          description:
            'Authorized profile valuation and UC gift-card planning for collection showcases targeting budgets under PKR 45,000. Numeric Player UID only — no account transfers, passwords, or OTPs.',
          pricePkr: 10000,
          priceRangeLabel: 'Under PKR 45K',
          imageUrl: ASSET_IMAGES.lowBudgetShowcase,
        };
      }
      if (next.id === 'prod-15' && next.imageUrl === ASSET_IMAGES.goldenShowcase) {
        next = { ...next, imageUrl: ASSET_IMAGES.premiumShowcase };
      }
      if (next.id === 'prod-17' && next.title.includes('Conqueror')) {
        next = {
          ...next,
          slug: 'rear-collection-level-under-100k',
          title: 'Rear Collection Level Under Budget Like Under 100k',
          description:
            'Authorized profile valuation and UC gift-card planning for collection showcases targeting budgets under PKR 100,000. Numeric Player UID only — no account transfers, passwords, or OTPs.',
          pricePkr: 10000,
          priceRangeLabel: 'Under PKR 100k',
          imageUrl: ASSET_IMAGES.rearCollectionShowcase,
        };
      }
      if (next.id === 'prod-16' && next.title.includes('Elite Collector')) {
        next = {
          ...next,
          slug: 'under-budget-250k-to-350k-rear-collection',
          title: 'Under Budget 250K to 350K Rear Collection',
          description:
            'Authorized profile valuation and UC gift-card planning for collection showcases in the PKR 250,000 to PKR 350,000 budget tier. Numeric Player UID only — no account transfers, passwords, or OTPs.',
          pricePkr: 250000,
          priceRangeLabel: 'PKR 250K – 350K',
          imageUrl: ASSET_IMAGES.midBudgetShowcase,
        };
      }
      if (next.id === 'prod-18' && next.title.includes('Small Budget')) {
        next = {
          ...next,
          slug: 'best-deal-under-200k-1-5-lakh-to-2-lakh',
          title: 'Best Deal Under Rs. 200K (Rs. 1.5 Lakh to Rs. 2 Lakh)',
          description:
            'Authorized profile valuation and UC gift-card planning for collection showcases budgeted from PKR 1.5 Lakh (150,000) to PKR 2 Lakh (200,000). Numeric Player UID only — never asks for passwords or OTPs.',
          pricePkr: 150000,
          priceRangeLabel: 'PKR 1.5 Lakh – 2 Lakh',
        };
      }
      return next;
    });
    const existingIds = new Set(migratedProducts.map((p) => p.id));
    const showcaseIds = ['prod-14', 'prod-15', 'prod-16', 'prod-17', 'prod-18'];
    const missingShowcase = fallback.products.filter(
      (p) => showcaseIds.includes(p.id) && !existingIds.has(p.id)
    );
    const seenProductIds = new Set<string>();
    const finalProducts = (
      missingShowcase.length ? [...migratedProducts, ...missingShowcase] : migratedProducts
    ).filter((p) => {
      if (p.id === 'prod-8' || p.title.toLowerCase().includes('steam wallet')) return false;
      if (seenProductIds.has(p.id)) return false;
      seenProductIds.add(p.id);
      return true;
    });
    const loadedCategories = (parsed.categories?.length ? parsed.categories : fallback.categories).map(
      (c) =>
        c.id === 'cat-4' && c.description.includes('Steam Wallet')
          ? { ...c, description: c.description.replace('Steam Wallet, ', '') }
          : c
    );
    const cleanedSavedByUser = Object.fromEntries(
      Object.entries(parsed.savedByUser ?? fallback.savedByUser).map(([uid, ids]) => [
        uid,
        ids.filter((id) => id !== 'prod-8'),
      ])
    );
    return {
      users: parsed.users?.length ? parsed.users : fallback.users,
      categories: loadedCategories,
      products: finalProducts,
      reviews: parsed.reviews?.length ? parsed.reviews : fallback.reviews,
      promotions: parsed.promotions?.length ? parsed.promotions : fallback.promotions,
      orders: parsed.orders ?? fallback.orders,
      paymentRecords: parsed.paymentRecords ?? fallback.paymentRecords,
      withdrawals: parsed.withdrawals ?? fallback.withdrawals,
      notifications: parsed.notifications ?? fallback.notifications,
      tickets: parsed.tickets ?? fallback.tickets,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
      savedByUser: cleanedSavedByUser,
      cart: (parsed.cart ?? []).filter((item) => item.productId !== 'prod-8'),
      currentUserId: parsed.currentUserId !== undefined ? parsed.currentUserId : fallback.currentUserId,
    };
  } catch {
    return createInitialState();
  }
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface StoreContextValue {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  catalogCategory: string;
  setCatalogCategory: (slug: string) => void;
  catalogSearch: string;
  setCatalogSearch: (query: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  state: PersistedState;
  currentUser: UserAccount | null;
  savedProductIds: string[];
  unreadNotificationsCount: number;
  cartCount: number;
  cartSubtotalPkr: number;

  // Auth
  login: (email: string, password: string) => ActionResult;
  register: (payload: { name: string; email: string; phone: string; password: string }) => ActionResult;
  switchDemoUser: (userId: string) => void;
  logout: () => void;
  updateProfile: (name: string, phone: string) => ActionResult;

  // Cart & Saved & Reviews
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => ActionResult;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleSavedProduct: (productId: string) => void;
  addReview: (productId: string, rating: number, comment: string) => ActionResult;

  // Checkout & Payment Verification
  validatePromo: (code: string, subtotalPkr: number) => ActionResult<{ promo: Promotion; discountPkr: number }>;
  placeOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    playerUid: string;
    paymentMethod: PaymentMethod;
    promoCode: string;
    notes: string;
  }) => ActionResult<Order>;
  submitPaymentReference: (orderNumber: string, transactionRef: string) => ActionResult<Order>;

  // Notifications & Support
  markAllNotificationsRead: () => void;
  createSupportTicket: (payload: {
    name: string;
    email: string;
    type: SupportTicket['type'];
    orderNumber: string;
    subject: string;
    message: string;
  }) => ActionResult<SupportTicket>;

  // Seller
  applyAsSeller: (payload: {
    storeName: string;
    storeDescription: string;
    payoutMethod: PayoutMethod;
    payoutAccount: string;
  }) => ActionResult;
  submitSellerProduct: (payload: {
    title: string;
    description: string;
    categorySlug: string;
    pricePkr: number;
    discountPercent: number;
    stock: number;
    imageUrl: string;
    deliveryType: Product['deliveryType'];
    requiresPlayerUid: boolean;
  }) => ActionResult<Product>;
  updateSellerProduct: (productId: string, patch: { pricePkr: number; discountPercent: number; stock: number }) => ActionResult;
  requestWithdrawal: (amountPkr: number) => ActionResult;

  // Admin
  adminVerifyOrderPayment: (orderId: string, referenceId: string, verificationSource: string) => ActionResult;
  adminUpdateOrderStatus: (orderId: string, status: OrderStatus) => ActionResult;
  adminUpdateUser: (userId: string, patch: { sellerStatus?: SellerStatus; isSuspended?: boolean }) => ActionResult;
  adminUpdateProduct: (
    productId: string,
    patch: Partial<Pick<Product, 'approvalStatus' | 'pricePkr' | 'discountPercent' | 'stock' | 'isFeatured'>>
  ) => ActionResult;
  adminAddCategory: (name: string, description: string, policyNote: string) => ActionResult;
  adminToggleCategory: (categoryId: string) => void;
  adminAddPromo: (payload: {
    code: string;
    type: 'percent' | 'fixed';
    value: number;
    minOrderPkr: number;
    description: string;
  }) => ActionResult;
  adminTogglePromo: (promoId: string) => void;
  adminUpdateWithdrawal: (withdrawalId: string, status: Withdrawal['status'], adminNote: string) => ActionResult;
  adminUpdateTicket: (ticketId: string, status: SupportTicket['status'], adminReply: string) => ActionResult;
  adminUpdateSettings: (patch: Partial<SiteSettings>) => void;
  resetDemoStore: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [catalogCategory, setCatalogCategory] = useState<string>('all');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const savedProductIds = useMemo(
    () => (currentUser ? state.savedByUser[currentUser.id] || [] : []),
    [currentUser, state.savedByUser]
  );

  const unreadNotificationsCount = useMemo(
    () => (currentUser ? state.notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length : 0),
    [currentUser, state.notifications]
  );

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotalPkr = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + getDiscountedPrice(product.pricePkr, product.discountPercent) * item.quantity;
    }, 0);
  }, [state.cart, state.products]);

  const pushNotification = (
    notifications: NotificationItem[],
    userId: string,
    title: string,
    message: string
  ): NotificationItem[] => {
    const entry: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    return [entry, ...notifications];
  };

  const login = (email: string, password: string): ActionResult => {
    const cleanEmail = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail && u.password === password);
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    if (user.isSuspended) return { ok: false, error: 'Account suspended. Contact Jack Gaming Store support.' };
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    showToast(`Signed in as ${user.name}`);
    return { ok: true };
  };

  const register = (payload: { name: string; email: string; phone: string; password: string }): ActionResult => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (payload.name.trim().length < 2) return { ok: false, error: 'Enter your full name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { ok: false, error: 'Enter a valid email address.' };
    if (payload.password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      role: 'customer',
      sellerStatus: 'none',
      storeName: '',
      storeDescription: '',
      payoutMethod: 'Easypaisa',
      payoutAccount: '',
      isSuspended: false,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      notifications: pushNotification(
        prev.notifications,
        newUser.id,
        'Welcome to Jack Gaming Store',
        'Your customer account is active. Explore authorized UC gift cards, vouchers, and accessories in PKR.'
      ),
      currentUserId: newUser.id,
    }));
    showToast(`Account created for ${newUser.name}`);
    return { ok: true };
  };

  const switchDemoUser = (userId: string) => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return;
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    showToast(`Switched active account to ${user.name} (${user.role.toUpperCase()})`);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out');
  };

  const updateProfile = (name: string, phone: string): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Sign in first.' };
    if (name.trim().length < 2) return { ok: false, error: 'Name must be at least 2 characters.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, name: name.trim(), phone: phone.trim() } : u)),
    }));
    showToast('Profile updated');
    return { ok: true };
  };

  const addToCart = (productId: string, quantity = 1, openDrawer = false): ActionResult => {
    const product = state.products.find((p) => p.id === productId && p.approvalStatus === 'approved');
    if (!product) return { ok: false, error: 'Product unavailable.' };
    if (product.stock < 1) return { ok: false, error: 'Product is out of stock.' };

    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextQty = Math.min(product.stock, (existing?.quantity || 0) + quantity);
      const nextCart = existing
        ? prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
        : [...prev.cart, { productId, quantity: nextQty }];
      return { ...prev, cart: nextCart };
    });

    window.dispatchEvent(new CustomEvent('jgs:add', { detail: product.imageUrl }));

    if (openDrawer) setIsCartOpen(true);
    else showToast(`Added ${product.title} to cart`);
    return { ok: true };
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const clamped = Math.min(product.stock, Math.max(1, quantity));
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: clamped } : c)),
    }));
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const toggleSavedProduct = (productId: string) => {
    if (!currentUser) {
      showToast('Sign in to save products');
      setActiveView('account');
      return;
    }
    setState((prev) => {
      const current = prev.savedByUser[currentUser.id] || [];
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
      return {
        ...prev,
        savedByUser: { ...prev.savedByUser, [currentUser.id]: next },
      };
    });
  };

  const addReview = (productId: string, rating: number, comment: string): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Sign in to submit a review.' };
    if (comment.trim().length < 5) return { ok: false, error: 'Write at least 5 characters for your review.' };
    const product = state.products.find((p) => p.id === productId);
    if (!product) return { ok: false, error: 'Product not found.' };

    const verifiedPurchase = state.orders.some(
      (o) =>
        o.userId === currentUser.id &&
        ['Confirmed', 'Processing', 'Completed'].includes(o.status) &&
        o.items.some((i) => i.productId === productId)
    );

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId,
      productTitle: product.title,
      userId: currentUser.id,
      authorName: currentUser.name,
      rating,
      comment: comment.trim(),
      verifiedPurchase,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const nextReviews = [newReview, ...prev.reviews];
      const productReviews = nextReviews.filter((r) => r.productId === productId);
      const avg =
        Math.round((productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length) * 10) / 10;
      return {
        ...prev,
        reviews: nextReviews,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, ratingAvg: avg, ratingCount: productReviews.length } : p
        ),
      };
    });
    showToast('Review published');
    return { ok: true };
  };

  const validatePromo = (
    code: string,
    subtotalPkr: number
  ): ActionResult<{ promo: Promotion; discountPkr: number }> => {
    const clean = code.trim().toUpperCase();
    if (!clean) return { ok: false, error: 'Enter a promo code.' };
    const promo = state.promotions.find((p) => p.code.toUpperCase() === clean && p.isActive);
    if (!promo) return { ok: false, error: 'Promo code is invalid or inactive.' };
    if (subtotalPkr < promo.minOrderPkr) {
      return { ok: false, error: `Minimum order of PKR ${promo.minOrderPkr.toLocaleString()} required for ${promo.code}.` };
    }
    const discountPkr =
      promo.type === 'percent' ? Math.round((subtotalPkr * promo.value) / 100) : Math.min(subtotalPkr, promo.value);
    return { ok: true, data: { promo, discountPkr } };
  };

  const placeOrder = (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    playerUid: string;
    paymentMethod: PaymentMethod;
    promoCode: string;
    notes: string;
  }): ActionResult<Order> => {
    if (state.cart.length === 0) return { ok: false, error: 'Your cart is empty.' };
    if (containsSensitiveAccountTerms(`${payload.notes} ${payload.playerUid}`)) {
      return { ok: false, error: 'Jack Gaming Store never collects PUBG passwords, OTPs, or recovery codes.' };
    }
    if (payload.customerName.trim().length < 2) return { ok: false, error: 'Enter customer name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.customerEmail.trim())) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (payload.customerPhone.trim().length < 7) return { ok: false, error: 'Enter a valid Pakistani phone number.' };

    let requiresUid = false;
    let subtotalPkr = 0;
    const orderItems: Order['items'] = [];

    for (const ci of state.cart) {
      const product = state.products.find((p) => p.id === ci.productId && p.approvalStatus === 'approved');
      if (!product) return { ok: false, error: 'One of the items in your cart is unavailable.' };
      if (product.stock < ci.quantity) {
        return { ok: false, error: `Only ${product.stock} unit(s) left for ${product.title}.` };
      }
      if (product.requiresPlayerUid) requiresUid = true;
      const unitPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
      const lineTotal = unitPrice * ci.quantity;
      subtotalPkr += lineTotal;
      orderItems.push({
        productId: product.id,
        sellerId: product.sellerId,
        productTitle: product.title,
        unitPricePkr: unitPrice,
        quantity: ci.quantity,
        lineTotalPkr: lineTotal,
      });
    }

    const cleanUid = payload.playerUid.trim();
    if (requiresUid && !/^\d{5,15}$/.test(cleanUid)) {
      return {
        ok: false,
        error: 'Enter your numeric PUBG Player UID (5–15 digits) for popularity delivery. Never enter a password.',
      };
    }
    if (cleanUid && !/^\d{5,15}$/.test(cleanUid)) {
      return { ok: false, error: 'PUBG Player UID must contain 5–15 digits only.' };
    }

    let discountPkr = 0;
    let appliedPromo = '';
    if (payload.promoCode.trim()) {
      const promoCheck = validatePromo(payload.promoCode, subtotalPkr);
      if (promoCheck.ok && promoCheck.data) {
        discountPkr = promoCheck.data.discountPkr;
        appliedPromo = promoCheck.data.promo.code;
      }
    }

    const totalPkr = Math.max(100, subtotalPkr - discountPkr);
    const commissionRate = state.settings.commissionRate || 5;
    const commissionPkr = Math.round((totalPkr * commissionRate) / 100);
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const codeSuffix = Math.random().toString(16).slice(2, 6).toUpperCase();
    const orderNumber = `JGS-${y}${m}${d}-${codeSuffix}`;

    const fraudFlag = totalPkr >= 50000 ? 'High-value transaction verification required' : '';

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: currentUser?.id || 'guest',
      customerName: payload.customerName.trim(),
      customerEmail: payload.customerEmail.trim().toLowerCase(),
      customerPhone: payload.customerPhone.trim(),
      playerUid: cleanUid,
      items: orderItems,
      subtotalPkr,
      discountPkr,
      promoCode: appliedPromo,
      commissionRate,
      commissionPkr,
      totalPkr,
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'Awaiting Payment',
      transactionRef: '',
      gatewayVerified: false,
      status: 'Pending',
      fraudFlag,
      notes: payload.notes.trim(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
      products: prev.products.map((p) => {
        const bought = orderItems.find((i) => i.productId === p.id);
        return bought ? { ...p, stock: p.stock - bought.quantity, salesCount: p.salesCount + bought.quantity } : p;
      }),
      promotions: appliedPromo
        ? prev.promotions.map((pr) => (pr.code === appliedPromo ? { ...pr, usageCount: pr.usageCount + 1 } : pr))
        : prev.promotions,
      notifications: currentUser
        ? pushNotification(
            prev.notifications,
            currentUser.id,
            `Order ${orderNumber} Placed`,
            `Complete your ${payload.paymentMethod} transfer (PKR ${totalPkr.toLocaleString()}) and submit the Transaction Reference ID.`
          )
        : prev.notifications,
    }));

    return { ok: true, data: newOrder };
  };

  const submitPaymentReference = (orderNumber: string, transactionRef: string): ActionResult<Order> => {
    const cleanRef = transactionRef.trim();
    if (!/^[a-zA-Z0-9_-]{6,64}$/.test(cleanRef)) {
      return { ok: false, error: 'Enter a valid alphanumeric Transaction Reference ID (6–64 characters).' };
    }
    const target = state.orders.find((o) => o.orderNumber === orderNumber);
    if (!target) return { ok: false, error: 'Order not found.' };
    if (state.orders.some((o) => o.transactionRef === cleanRef && o.orderNumber !== orderNumber)) {
      return { ok: false, error: 'This Transaction Reference ID is already linked to another order.' };
    }

    // Security policy: never mark order Confirmed/Paid solely from user submission!
    const updated: Order = {
      ...target,
      transactionRef: cleanRef,
      paymentStatus: 'Submitted - Pending Gateway Verification',
      status: 'Payment Processing',
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.orderNumber === orderNumber ? updated : o)),
      notifications: currentUser
        ? pushNotification(
            prev.notifications,
            currentUser.id,
            `Reference Logged · ${orderNumber}`,
            `TID ${cleanRef} submitted via ${target.paymentMethod}. Order stays in Payment Processing until verified against trusted settlement records.`
          )
        : prev.notifications,
    }));

    showToast(`Reference ${cleanRef} logged for gateway verification`);
    return { ok: true, data: updated };
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n)),
    }));
  };

  const createSupportTicket = (payload: {
    name: string;
    email: string;
    type: SupportTicket['type'];
    orderNumber: string;
    subject: string;
    message: string;
  }): ActionResult<SupportTicket> => {
    if (containsSensitiveAccountTerms(`${payload.subject} ${payload.message}`)) {
      return { ok: false, error: 'Never include PUBG passwords, OTPs, or recovery codes in support tickets.' };
    }
    if (payload.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
      return { ok: false, error: 'Enter a valid name and email address.' };
    }
    if (payload.subject.trim().length < 4 || payload.message.trim().length < 10) {
      return { ok: false, error: 'Provide a clear subject and description (at least 10 characters).' };
    }

    const ticket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `TKT-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
      userId: currentUser?.id,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      type: payload.type,
      orderNumber: payload.orderNumber.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'Open',
      adminReply: '',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets],
      notifications: currentUser
        ? pushNotification(
            prev.notifications,
            currentUser.id,
            `Ticket ${ticket.ticketNumber} Opened`,
            `Our team received your ${payload.type.toLowerCase()} regarding "${ticket.subject}".`
          )
        : prev.notifications,
    }));

    showToast(`Support ticket ${ticket.ticketNumber} submitted`);
    return { ok: true, data: ticket };
  };

  const applyAsSeller = (payload: {
    storeName: string;
    storeDescription: string;
    payoutMethod: PayoutMethod;
    payoutAccount: string;
  }): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Sign in to apply as a seller.' };
    if (payload.storeName.trim().length < 3 || payload.storeDescription.trim().length < 10 || payload.payoutAccount.trim().length < 6) {
      return { ok: false, error: 'Provide your store name, description (10+ chars), and valid payout account.' };
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              role: u.role === 'admin' ? 'admin' : 'seller',
              sellerStatus: 'pending',
              storeName: payload.storeName.trim(),
              storeDescription: payload.storeDescription.trim(),
              payoutMethod: payload.payoutMethod,
              payoutAccount: payload.payoutAccount.trim(),
            }
          : u
      ),
      notifications: pushNotification(
        prev.notifications,
        currentUser.id,
        'Seller Verification Pending',
        `Your storefront "${payload.storeName.trim()}" is queued for Admin verification.`
      ),
    }));
    showToast('Seller application submitted for Admin review');
    return { ok: true };
  };

  const submitSellerProduct = (payload: {
    title: string;
    description: string;
    categorySlug: string;
    pricePkr: number;
    discountPercent: number;
    stock: number;
    imageUrl: string;
    deliveryType: Product['deliveryType'];
    requiresPlayerUid: boolean;
  }): ActionResult<Product> => {
    if (!currentUser) return { ok: false, error: 'Sign in first.' };
    if (currentUser.sellerStatus !== 'approved' && currentUser.role !== 'admin') {
      return { ok: false, error: 'Seller verification approval is required before submitting listings.' };
    }
    const lower = `${payload.title} ${payload.description}`.toLowerCase();
    if (lower.includes('account for sale') || lower.includes('pubg account') || lower.includes('account transfer')) {
      return { ok: false, error: 'Unauthorized account sales violate publisher policies and are blocked.' };
    }
    if (payload.title.trim().length < 4 || payload.description.trim().length < 15 || payload.pricePkr < 50) {
      return { ok: false, error: 'Complete title, description (15+ chars), and PKR price (>= 50).' };
    }

    const product: Product = {
      id: `prod-${Date.now()}`,
      slug: `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(16).slice(2, 6)}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      categorySlug: payload.categorySlug,
      sellerId: currentUser.id,
      sellerStoreName: currentUser.storeName || currentUser.name,
      pricePkr: Math.round(payload.pricePkr),
      discountPercent: Math.min(90, Math.max(0, Math.round(payload.discountPercent))),
      stock: Math.max(0, Math.round(payload.stock)),
      imageUrl: payload.imageUrl,
      deliveryType: payload.deliveryType,
      requiresPlayerUid: payload.requiresPlayerUid,
      isFeatured: false,
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      salesCount: 0,
      ratingAvg: 5.0,
      ratingCount: 0,
      approvalStatus: currentUser.role === 'admin' ? 'approved' : 'pending',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      products: [product, ...prev.products],
    }));

    showToast(
      product.approvalStatus === 'approved'
        ? 'Product published to Jack Gaming Store'
        : 'Product submitted for Admin approval'
    );
    return { ok: true, data: product };
  };

  const updateSellerProduct = (
    productId: string,
    patch: { pricePkr: number; discountPercent: number; stock: number }
  ): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Sign in first.' };
    if (patch.pricePkr < 50 || patch.stock < 0 || patch.discountPercent < 0 || patch.discountPercent > 90) {
      return { ok: false, error: 'Invalid PKR price, discount, or stock value.' };
    }
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId && (p.sellerId === currentUser.id || currentUser.role === 'admin')
          ? {
              ...p,
              pricePkr: Math.round(patch.pricePkr),
              discountPercent: Math.round(patch.discountPercent),
              stock: Math.round(patch.stock),
            }
          : p
      ),
    }));
    showToast('Inventory updated');
    return { ok: true };
  };

  const requestWithdrawal = (amountPkr: number): ActionResult => {
    if (!currentUser || (currentUser.sellerStatus !== 'approved' && currentUser.role !== 'admin')) {
      return { ok: false, error: 'Verified seller status required.' };
    }
    if (amountPkr < 1000) return { ok: false, error: 'Minimum withdrawal is PKR 1,000.' };

    const commissionRate = state.settings.commissionRate || 5;
    const verifiedGross = state.orders
      .filter((o) => o.gatewayVerified && !['Cancelled', 'Refunded'].includes(o.status))
      .flatMap((o) => o.items)
      .filter((i) => i.sellerId === currentUser.id)
      .reduce((sum, i) => sum + i.lineTotalPkr, 0);
    const netEarnings = Math.round(verifiedGross * (1 - commissionRate / 100));
    const withdrawn = state.withdrawals
      .filter((w) => w.sellerId === currentUser.id && w.status !== 'Rejected')
      .reduce((sum, w) => sum + w.amountPkr, 0);
    const available = Math.max(0, netEarnings - withdrawn);

    if (amountPkr > available) {
      return { ok: false, error: `Available balance is PKR ${available.toLocaleString()}.` };
    }

    const wd: Withdrawal = {
      id: `wd-${Date.now()}`,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      storeName: currentUser.storeName || currentUser.name,
      amountPkr: Math.round(amountPkr),
      payoutMethod: currentUser.payoutMethod || 'Easypaisa',
      payoutAccount: currentUser.payoutAccount || 'Configured Account',
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      withdrawals: [wd, ...prev.withdrawals],
    }));
    showToast(`Withdrawal request of PKR ${amountPkr.toLocaleString()} submitted`);
    return { ok: true };
  };

  const adminVerifyOrderPayment = (orderId: string, referenceId: string, verificationSource: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: 'Order not found.' };

    const finalRef = referenceId.trim() || order.transactionRef;
    if (finalRef.length < 6) {
      return { ok: false, error: 'Provide a valid gateway/bank reference ID (6+ chars) to verify.' };
    }

    const record: TrustedPaymentRecord = {
      id: `pay-${Date.now()}`,
      orderNumber: order.orderNumber,
      gateway: order.paymentMethod,
      referenceId: finalRef,
      amountPkr: order.totalPkr,
      verifiedByAdmin: currentUser.name,
      verificationSource: verificationSource.trim() || `${order.paymentMethod} Merchant Settlement Ledger`,
      verifiedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      paymentRecords: [record, ...prev.paymentRecords.filter((r) => r.orderNumber !== order.orderNumber)],
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              gatewayVerified: true,
              transactionRef: finalRef,
              paymentStatus: 'Verified Settled',
              status: 'Confirmed',
              updatedAt: new Date().toISOString(),
            }
          : o
      ),
      notifications: pushNotification(
        prev.notifications,
        order.userId,
        `Payment Verified · ${order.orderNumber}`,
        `Settlement ${finalRef} verified via ${record.verificationSource}. Order is now Confirmed.`
      ),
    }));

    showToast(`Verified payment ${finalRef} for ${order.orderNumber}`);
    return { ok: true };
  };

  const adminUpdateOrderStatus = (orderId: string, status: OrderStatus): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: 'Order not found.' };

    if (['Confirmed', 'Processing', 'Completed'].includes(status) && !order.gatewayVerified) {
      return { ok: false, error: 'Verify payment against trusted settlement records before confirming or completing.' };
    }

    const shouldRestoreStock =
      ['Cancelled', 'Refunded'].includes(status) && !['Cancelled', 'Refunded'].includes(order.status);

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              paymentStatus: status === 'Refunded' ? 'Refunded' : o.paymentStatus,
              updatedAt: new Date().toISOString(),
            }
          : o
      ),
      products: shouldRestoreStock
        ? prev.products.map((p) => {
            const item = order.items.find((i) => i.productId === p.id);
            return item ? { ...p, stock: p.stock + item.quantity } : p;
          })
        : prev.products,
      notifications: pushNotification(
        prev.notifications,
        order.userId,
        `Order ${order.orderNumber} · ${status}`,
        `Order status updated to ${status}.`
      ),
    }));

    showToast(`Order ${order.orderNumber} set to ${status}`);
    return { ok: true };
  };

  const adminUpdateUser = (
    userId: string,
    patch: { sellerStatus?: SellerStatus; isSuspended?: boolean }
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    if (userId === currentUser.id) return { ok: false, error: 'Cannot modify your active admin account.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              sellerStatus: patch.sellerStatus ?? u.sellerStatus,
              isSuspended: patch.isSuspended ?? u.isSuspended,
            }
          : u
      ),
      notifications: patch.sellerStatus
        ? pushNotification(
            prev.notifications,
            userId,
            'Seller Account Status',
            `Your seller verification status is now ${patch.sellerStatus.toUpperCase()}.`
          )
        : prev.notifications,
    }));
    showToast('Account status updated');
    return { ok: true };
  };

  const adminUpdateProduct = (
    productId: string,
    patch: Partial<Pick<Product, 'approvalStatus' | 'pricePkr' | 'discountPercent' | 'stock' | 'isFeatured'>>
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    }));
    showToast('Product updated');
    return { ok: true };
  };

  const adminAddCategory = (name: string, description: string, policyNote: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin access required.' };
    if (name.trim().length < 3) return { ok: false, error: 'Category name too short.' };
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cat: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name: name.trim(),
      description: description.trim() || 'Authorized digital gaming products.',
      policyNote: policyNote.trim() || 'Publisher-compliant products only.',
      sortOrder: state.categories.length + 1,
      isActive: true,
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    showToast(`Added category ${cat.name}`);
    return { ok: true };
  };

  const adminToggleCategory = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === categoryId ? { ...c, isActive: !c.isActive } : c)),
    }));
  };

  const adminAddPromo = (payload: {
    code: string;
    type: 'percent' | 'fixed';
    value: number;
    minOrderPkr: number;
    description: string;
  }): ActionResult => {
    const clean = payload.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(clean) || payload.value <= 0) {
      return { ok: false, error: 'Provide an alphanumeric code and positive value.' };
    }
    const promo: Promotion = {
      id: `promo-${Date.now()}`,
      code: clean,
      type: payload.type,
      value: Math.round(payload.value),
      minOrderPkr: Math.max(0, Math.round(payload.minOrderPkr)),
      description: payload.description.trim() || `${clean} discount`,
      isActive: true,
      usageCount: 0,
    };
    setState((prev) => ({ ...prev, promotions: [promo, ...prev.promotions] }));
    showToast(`Promo ${clean} created`);
    return { ok: true };
  };

  const adminTogglePromo = (promoId: string) => {
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.map((p) => (p.id === promoId ? { ...p, isActive: !p.isActive } : p)),
    }));
  };

  const adminUpdateWithdrawal = (
    withdrawalId: string,
    status: Withdrawal['status'],
    adminNote: string
  ): ActionResult => {
    setState((prev) => ({
      ...prev,
      withdrawals: prev.withdrawals.map((w) =>
        w.id === withdrawalId ? { ...w, status, adminNote: adminNote.trim() } : w
      ),
    }));
    showToast(`Withdrawal marked ${status}`);
    return { ok: true };
  };

  const adminUpdateTicket = (
    ticketId: string,
    status: SupportTicket['status'],
    adminReply: string
  ): ActionResult => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, adminReply: adminReply.trim() } : t
      ),
    }));
    showToast(`Ticket updated to ${status}`);
    return { ok: true };
  };

  const adminUpdateSettings = (patch: Partial<SiteSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    showToast('Store settings saved');
  };

  const resetDemoStore = () => {
    const fresh = createInitialState();
    setState(fresh);
    showToast('Seeded marketplace data restored');
  };

  const value: StoreContextValue = {
    activeView,
    setActiveView,
    catalogCategory,
    setCatalogCategory,
    catalogSearch,
    setCatalogSearch,
    selectedProductId,
    setSelectedProductId,
    isCartOpen,
    setIsCartOpen,
    toastMessage,
    showToast,
    state,
    currentUser,
    savedProductIds,
    unreadNotificationsCount,
    cartCount,
    cartSubtotalPkr,
    login,
    register,
    switchDemoUser,
    logout,
    updateProfile,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleSavedProduct,
    addReview,
    validatePromo,
    placeOrder,
    submitPaymentReference,
    markAllNotificationsRead,
    createSupportTicket,
    applyAsSeller,
    submitSellerProduct,
    updateSellerProduct,
    requestWithdrawal,
    adminVerifyOrderPayment,
    adminUpdateOrderStatus,
    adminUpdateUser,
    adminUpdateProduct,
    adminAddCategory,
    adminToggleCategory,
    adminAddPromo,
    adminTogglePromo,
    adminUpdateWithdrawal,
    adminUpdateTicket,
    adminUpdateSettings,
    resetDemoStore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
