import { useState } from 'react';
import { BarChart3, CheckCircle2, Clock, PackagePlus, Store, Upload, Wallet } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import type { PayoutMethod, Product } from '../types/marketplace';
import { formatPkr, formatShortDate, getDiscountedPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

type SellerTab = 'inventory' | 'add' | 'orders' | 'payouts';

export function SellerDashboard() {
  const {
    state,
    currentUser,
    switchDemoUser,
    setActiveView,
    applyAsSeller,
    submitSellerProduct,
    updateSellerProduct,
    requestWithdrawal,
  } = useStore();

  const [tab, setTab] = useState<SellerTab>('inventory');

  // Seller application form
  const [storeName, setStoreName] = useState('');
  const [storeDesc, setStoreDesc] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('Easypaisa');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [applyError, setApplyError] = useState('');

  // Add product form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categorySlug, setCategorySlug] = useState('pubg-uc-gift-cards');
  const [pricePkr, setPricePkr] = useState(2500);
  const [discountPercent, setDiscountPercent] = useState(5);
  const [stock, setStock] = useState(50);
  const [deliveryType, setDeliveryType] = useState<Product['deliveryType']>('Instant Digital Code');
  const [requiresPlayerUid, setRequiresPlayerUid] = useState(false);
  const [imageUrl, setImageUrl] = useState(ASSET_IMAGES.uc);
  const [addError, setAddError] = useState('');

  // Inline inventory edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editDiscount, setEditDiscount] = useState(0);
  const [editStock, setEditStock] = useState(0);

  // Withdrawal form
  const [withdrawAmount, setWithdrawAmount] = useState(1000);
  const [withdrawError, setWithdrawError] = useState('');

  if (!currentUser) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 text-center">
        <div className="rounded-lg border border-line bg-surface p-8">
          <Store className="mx-auto h-9 w-9 text-accent" />
          <h1 className="mt-3 font-display text-2xl font-bold text-ink">Jack Gaming Store Seller Hub</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with your account to apply as a verified seller, or test immediately with our seeded verified merchant.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => switchDemoUser('usr-seller-1')}
              className="rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Demo as Jack Official Vault
            </button>
            <button
              type="button"
              onClick={() => setActiveView('account')}
              className="rounded-lg border border-line px-5 py-2.5 text-xs font-semibold text-ink cursor-pointer"
            >
              Sign In / Register
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (currentUser.sellerStatus === 'none' && currentUser.role !== 'admin') {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-line bg-surface p-7">
          <h1 className="font-display text-2xl font-bold text-ink">Apply for Seller Verification</h1>
          <p className="mt-1.5 text-sm text-muted">
            Every seller on Jack Gaming Store is verified before publishing authorized digital products or gear.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setApplyError('');
              const res = applyAsSeller({ storeName, storeDescription: storeDesc, payoutMethod, payoutAccount });
              if (!res.ok) setApplyError(res.error || 'Submission failed.');
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-ink">Store Name</label>
              <input
                required
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Islamabad Esports Vault"
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink">Store Description &amp; Authorized Catalog Focus</label>
              <textarea
                required
                rows={3}
                value={storeDesc}
                onChange={(e) => setStoreDesc(e.target.value)}
                placeholder="Describe the authorized gift cards, vouchers, or hardware you supply..."
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink">Payout Method</label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
                >
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Bank Transfer">Bank Transfer (IBAN)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Payout Account / IBAN</label>
                <input
                  required
                  type="text"
                  value={payoutAccount}
                  onChange={(e) => setPayoutAccount(e.target.value)}
                  placeholder="0300-1234567 or PK..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
            </div>
            {applyError && <p className="text-xs text-bad">{applyError}</p>}
            <button
              type="submit"
              className="rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Submit for Verification
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (currentUser.sellerStatus !== 'approved' && currentUser.role !== 'admin') {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-warn/30 bg-surface p-7">
          <div className="flex items-center gap-2 text-warn font-semibold text-sm">
            <Clock className="h-5 w-5" />
            Seller Verification: {currentUser.sellerStatus.toUpperCase()}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">
            {currentUser.storeName || currentUser.name}
          </h1>
          <p className="mt-2 text-sm text-ink">
            Your seller application is currently under administrator review. Once approved, you can upload products, manage inventory, and request PKR payouts.
          </p>
          <button
            type="button"
            onClick={() => switchDemoUser('usr-seller-1')}
            className="mt-5 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
          >
            Preview Verified Seller (Jack Official Vault)
          </button>
        </div>
      </section>
    );
  }

  const myProducts = state.products.filter((p) => p.sellerId === currentUser.id);
  const myOrders = state.orders.filter((o) => o.items.some((i) => i.sellerId === currentUser.id));
  const myWithdrawals = state.withdrawals.filter((w) => w.sellerId === currentUser.id);
  const commissionRate = state.settings.commissionRate || 5;

  const verifiedGross = myOrders
    .filter((o) => o.gatewayVerified && !['Cancelled', 'Refunded'].includes(o.status))
    .flatMap((o) => o.items)
    .filter((i) => i.sellerId === currentUser.id)
    .reduce((sum, i) => sum + i.lineTotalPkr, 0);
  const netEarnings = Math.round(verifiedGross * (1 - commissionRate / 100));
  const withdrawnTotal = myWithdrawals
    .filter((w) => w.status !== 'Rejected')
    .reduce((sum, w) => sum + w.amountPkr, 0);
  const availableBalance = Math.max(0, netEarnings - withdrawnTotal);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setAddError('Upload PNG, JPEG, or WebP images only.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setAddError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const res = submitSellerProduct({
      title,
      description,
      categorySlug,
      pricePkr,
      discountPercent,
      stock,
      imageUrl,
      deliveryType,
      requiresPlayerUid,
    });
    if (!res.ok) {
      setAddError(res.error || 'Could not submit product.');
      return;
    }
    setTitle('');
    setDescription('');
    setTab('inventory');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-ok inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> Verified Seller Storefront
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">
            {currentUser.storeName || currentUser.name}
          </h1>
        </div>
        <div className="text-xs text-muted">
          Payout Account: <span className="font-mono text-ink">{currentUser.payoutMethod} · {currentUser.payoutAccount}</span>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Verified Gross Sales</p>
          <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">{formatPkr(verifiedGross)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Net Earnings (-{commissionRate}% fee)</p>
          <p className="mt-1 font-mono text-xl font-bold text-accent tabular-nums">{formatPkr(netEarnings)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Withdrawn / Pending</p>
          <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">{formatPkr(withdrawnTotal)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Available Payout Balance</p>
          <p className="mt-1 font-mono text-xl font-bold text-ok tabular-nums">{formatPkr(availableBalance)}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'inventory', label: `Inventory (${myProducts.length})`, icon: Store },
            { id: 'add', label: 'Add Product Listing', icon: PackagePlus },
            { id: 'orders', label: `Orders Received (${myOrders.length})`, icon: BarChart3 },
            { id: 'payouts', label: `Earnings & Withdrawals (${myWithdrawals.length})`, icon: Wallet },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-accent text-on-accent hover:bg-accent-strong '
                  : 'border border-line bg-surface text-ink hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-7">
        {/* Inventory */}
        {tab === 'inventory' && (
          <div className="space-y-3">
            {myProducts.map((p) => {
              const isEditing = editingId === p.id;
              return (
                <div key={p.id} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4 min-w-0">
                    <ProductImage src={p.imageUrl} alt={p.title} className="h-16 w-20 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className={p.approvalStatus === 'approved' ? 'text-ok' : p.approvalStatus === 'pending' ? 'text-warn' : 'text-bad'}>
                          {p.approvalStatus.toUpperCase()}
                        </span>
                        <span className="text-muted">·</span>
                        <span className="text-muted tabular-nums">{p.salesCount} sold</span>
                      </div>
                      <h3 className="mt-0.5 text-sm font-semibold text-ink truncate">{p.title}</h3>
                      <p className="font-mono text-xs text-ink tabular-nums">
                        {formatPkr(getDiscountedPrice(p.pricePkr, p.discountPercent))} · Stock: {p.stock}
                      </p>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(Number(e.target.value))}
                        aria-label="Price PKR"
                        className="h-9 w-24 rounded-lg border border-line bg-bg px-2 font-mono text-xs text-ink"
                      />
                      <input
                        type="number"
                        value={editDiscount}
                        onChange={(e) => setEditDiscount(Number(e.target.value))}
                        aria-label="Discount percent"
                        className="h-9 w-16 rounded-lg border border-line bg-bg px-2 font-mono text-xs text-ink"
                      />
                      <input
                        type="number"
                        value={editStock}
                        onChange={(e) => setEditStock(Number(e.target.value))}
                        aria-label="Stock"
                        className="h-9 w-16 rounded-lg border border-line bg-bg px-2 font-mono text-xs text-ink"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateSellerProduct(p.id, { pricePkr: editPrice, discountPercent: editDiscount, stock: editStock });
                          setEditingId(null);
                        }}
                        className="rounded-lg bg-accent text-on-accent px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-line px-3 py-2 text-xs text-ink cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(p.id);
                        setEditPrice(p.pricePkr);
                        setEditDiscount(p.discountPercent);
                        setEditStock(p.stock);
                      }}
                      className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer shrink-0"
                    >
                      Edit Price / Stock
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Add Product */}
        {tab === 'add' && (
          <form onSubmit={handleCreateProduct} className="max-w-2xl space-y-4 rounded-lg border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">Submit New Authorized Product</h2>
            <p className="text-xs text-muted">
              All seller listings require Admin review before appearing live on Jack Gaming Store.
            </p>

            <div>
              <label className="block text-xs font-medium text-ink">Product Title</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. PUBG Mobile 325 UC Gift Card"
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink">Category</label>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
                >
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Delivery Method</label>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value as Product['deliveryType'])}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
                >
                  <option value="Instant Digital Code">Instant Digital Code</option>
                  <option value="Authorized Player UID Delivery">Authorized Player UID Delivery</option>
                  <option value="Tracked Courier (Pakistan)">Tracked Courier (Pakistan)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink">Price (PKR)</label>
                <input
                  required
                  type="number"
                  min={50}
                  value={pricePkr}
                  onChange={(e) => setPricePkr(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Stock</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Description</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Authorized redemption instructions, region support, and warranty..."
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-2">Product Image</label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg px-4 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer">
                  <Upload className="h-4 w-4" /> Upload PNG/JPG
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
                </label>
                <select
                  value={imageUrl.startsWith('data:') ? 'custom' : imageUrl}
                  onChange={(e) => {
                    if (e.target.value !== 'custom') setImageUrl(e.target.value);
                  }}
                  className="h-9 rounded-lg border border-line bg-bg px-3 text-xs text-ink"
                >
                  <option value={ASSET_IMAGES.uc}>Preset: UC Gift Card</option>
                  <option value={ASSET_IMAGES.royalePass}>Preset: Royale Pass</option>
                  <option value={ASSET_IMAGES.voucher}>Preset: Gaming Voucher</option>
                  <option value={ASSET_IMAGES.popularity}>Preset: Popularity Crest</option>
                  <option value={ASSET_IMAGES.giftcards}>Preset: Gift Card Bundle</option>
                  <option value={ASSET_IMAGES.accessories}>Preset: Esports Hardware</option>
                  <option value={ASSET_IMAGES.collectionShowcase}>Preset: Collection Showcase</option>
                  <option value={ASSET_IMAGES.goldenShowcase}>Preset: Golden Temple Showcase</option>
                  <option value={ASSET_IMAGES.premiumShowcase}>Preset: Premium Showcase</option>
                  <option value={ASSET_IMAGES.rearCollectionShowcase}>Preset: Collection Showroom &amp; Outfits</option>
                  <option value={ASSET_IMAGES.midBudgetShowcase}>Preset: 250K–350K Showcase</option>
                  <option value={ASSET_IMAGES.lowBudgetShowcase}>Preset: Low Budget Under 45K</option>
                  {imageUrl.startsWith('data:') && <option value="custom">Uploaded Custom Image</option>}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={requiresPlayerUid}
                onChange={(e) => setRequiresPlayerUid(e.target.checked)}
                className="rounded border-white/20"
              />
              Requires numeric PUBG Player UID at checkout (never asks for password/OTP)
            </label>

            {addError && <p className="text-xs text-bad">{addError}</p>}

            <button
              type="submit"
              className="rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Submit Listing for Review
            </button>
          </form>
        )}

        {/* Orders Received */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {myOrders.length === 0 ? (
              <p className="rounded-lg border border-line bg-surface p-8 text-center text-sm text-muted">
                No incoming orders yet.
              </p>
            ) : (
              myOrders.map((o) => (
                <div key={o.id} className="rounded-lg border border-line bg-surface p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-ink">{o.orderNumber}</span>
                    <span className="text-ink">
                      {o.status} · {o.gatewayVerified ? 'Verified Settled' : 'Awaiting Verification'}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-ink">
                    {o.items
                      .filter((i) => i.sellerId === currentUser.id)
                      .map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{item.productTitle} × {item.quantity}</span>
                          <span className="font-mono tabular-nums">{formatPkr(item.lineTotalPkr)}</span>
                        </div>
                      ))}
                  </div>
                  {o.playerUid && (
                    <p className="mt-2 font-mono text-accent">Player UID: {o.playerUid}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Payouts */}
        {tab === 'payouts' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setWithdrawError('');
                const res = requestWithdrawal(withdrawAmount);
                if (!res.ok) setWithdrawError(res.error || 'Withdrawal failed.');
              }}
              className="rounded-lg border border-line bg-surface p-5 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-bold text-ink">Request Withdrawal</h2>
              <p className="mt-1 text-xs text-muted">
                Available Balance: <strong className="font-mono text-ok">{formatPkr(availableBalance)}</strong> (Min PKR 1,000)
              </p>
              <input
                type="number"
                min={1000}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                className="mt-4 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
              />
              {withdrawError && <p className="mt-2 text-xs text-bad">{withdrawError}</p>}
              <button
                type="submit"
                className="mt-4 w-full rounded-lg bg-accent text-on-accent py-2.5 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
              >
                Request Payout ({currentUser.payoutMethod})
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {myWithdrawals.map((w) => (
                <div key={w.id} className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 text-xs">
                  <div>
                    <p className="font-semibold text-ink">{w.payoutMethod} · {w.payoutAccount}</p>
                    <p className="text-muted">{formatShortDate(w.createdAt)} {w.adminNote && `· ${w.adminNote}`}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(w.amountPkr)}</p>
                    <p className="text-accent">{w.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
