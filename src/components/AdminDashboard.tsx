import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FolderKanban,
  LifeBuoy,
  PackageCheck,
  RotateCcw,
  Settings,
  Shield,
  Users,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderStatus } from '../types/marketplace';
import { formatPkr, formatShortDate, getOrderStatusStyle } from '../utils/format';

type AdminTab = 'orders' | 'products' | 'users' | 'categories' | 'withdrawals' | 'tickets' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Payment Processing',
  'Confirmed',
  'Processing',
  'Completed',
  'Cancelled',
  'Refunded',
];

export function AdminDashboard() {
  const {
    state,
    currentUser,
    switchDemoUser,
    setActiveView,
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
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('orders');
  const [verifyRefInputs, setVerifyRefInputs] = useState<Record<string, string>>({});
  const [verifyError, setVerifyError] = useState('');

  // Category & Promo forms
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoValue, setPromoValue] = useState(10);
  const [promoMin, setPromoMin] = useState(1500);

  // Ticket reply drafts
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Settings drafts
  const [heroHeadline, setHeroHeadline] = useState(state.settings.heroHeadline);
  const [announcement, setAnnouncement] = useState(state.settings.announcementBanner);
  const [commissionRate, setCommissionRate] = useState(state.settings.commissionRate);
  const [whatsappNumber, setWhatsappNumber] = useState(state.settings.whatsappNumber);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 text-center">
        <div className="rounded-lg border border-line bg-surface p-8">
          <Shield className="mx-auto h-9 w-9 text-accent" />
          <h1 className="mt-3 font-display text-2xl font-bold text-ink">Administrator Control Center</h1>
          <p className="mt-2 text-sm text-muted">
            Admin privileges are required to verify Easypaisa/JazzCash settlement records, approve sellers, and manage Jack Gaming Store content.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => switchDemoUser('usr-admin-1')}
              className="rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Sign In as Jack Store Admin
            </button>
            <button
              type="button"
              onClick={() => setActiveView('account')}
              className="rounded-lg border border-line px-5 py-2.5 text-xs font-semibold text-ink cursor-pointer"
            >
              Account Sign In
            </button>
          </div>
        </div>
      </section>
    );
  }

  const verifiedOrders = state.orders.filter(
    (o) => o.gatewayVerified && !['Cancelled', 'Refunded'].includes(o.status)
  );
  const verifiedRevenue = verifiedOrders.reduce((s, o) => s + o.totalPkr, 0);
  const totalCommission = verifiedOrders.reduce((s, o) => s + o.commissionPkr, 0);
  const pendingVerifications = state.orders.filter((o) => o.status === 'Payment Processing').length;
  const pendingApprovals =
    state.products.filter((p) => p.approvalStatus === 'pending').length +
    state.users.filter((u) => u.sellerStatus === 'pending').length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Admin</h1>
        </div>
        <button
          type="button"
          onClick={resetDemoStore}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink hover:text-ink cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
        </button>
      </div>

      {/* Analytics KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Verified Revenue</p>
          <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">{formatPkr(verifiedRevenue)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Platform Commission</p>
          <p className="mt-1 font-mono text-xl font-bold text-accent tabular-nums">{formatPkr(totalCommission)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Pending Payment Verification</p>
          <p className="mt-1 font-mono text-xl font-bold text-accent tabular-nums">{pendingVerifications}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">Pending Seller / Product Approvals</p>
          <p className="mt-1 font-mono text-xl font-bold text-warn tabular-nums">{pendingApprovals}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'orders', label: `Orders & Payments (${state.orders.length})`, icon: PackageCheck },
            { id: 'products', label: `Products (${state.products.length})`, icon: FolderKanban },
            { id: 'users', label: `Customers & Sellers (${state.users.length})`, icon: Users },
            { id: 'categories', label: 'Categories & Promos', icon: Shield },
            { id: 'withdrawals', label: `Withdrawals (${state.withdrawals.length})`, icon: Wallet },
            { id: 'tickets', label: `Complaints (${state.tickets.length})`, icon: LifeBuoy },
            { id: 'settings', label: 'Site Content', icon: Settings },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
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
        {/* Orders & Trusted Payment Verification */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {verifyError && <p className="text-xs text-bad">{verifyError}</p>}
            {state.orders.map((order) => {
              const style = getOrderStatusStyle(order.status);
              return (
                <div key={order.id} className="rounded-lg border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <span className="font-mono text-sm font-bold text-ink">{order.orderNumber}</span>
                      <span className="mx-2 text-muted">·</span>
                      <span className="text-xs text-ink">{order.customerName} ({order.customerPhone})</span>
                      {order.fraudFlag && (
                        <span className="ml-3 inline-flex items-center gap-1 text-xs text-warn">
                          <AlertTriangle className="h-3.5 w-3.5" /> {order.fraudFlag}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${style.bg} ${style.border} ${style.text}`}>
                        {order.status}
                      </span>
                      <span className="font-mono text-sm font-bold text-ink tabular-nums">
                        {formatPkr(order.totalPkr)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="space-y-1 text-xs text-ink lg:col-span-6">
                      {order.items.map((item, idx) => (
                        <p key={idx}>
                          {item.productTitle} × {item.quantity} ({formatPkr(item.lineTotalPkr)})
                        </p>
                      ))}
                      <p className="text-muted pt-1">
                        Gateway: <strong className="text-ink">{order.paymentMethod}</strong> ·{' '}
                        {order.paymentStatus}
                        {order.transactionRef && (
                          <span className="ml-2 font-mono text-accent">TID: {order.transactionRef}</span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 lg:col-span-6">
                      {!order.gatewayVerified && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={verifyRefInputs[order.id] ?? order.transactionRef}
                            onChange={(e) => setVerifyRefInputs({ ...verifyRefInputs, [order.id]: e.target.value })}
                            placeholder="Settlement Reference ID"
                            className="h-9 rounded-lg border border-line bg-bg px-3 font-mono text-xs text-ink"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyError('');
                              const res = adminVerifyOrderPayment(
                                order.id,
                                verifyRefInputs[order.id] ?? order.transactionRef,
                                `${order.paymentMethod} Settlement Feed`
                              );
                              if (!res.ok) setVerifyError(res.error || 'Verification failed.');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-ok px-3 py-2 text-xs font-semibold text-on-accent hover:opacity-90 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Verify Payment
                          </button>
                        </div>
                      )}

                      <select
                        value={order.status}
                        onChange={(e) => {
                          setVerifyError('');
                          const res = adminUpdateOrderStatus(order.id, e.target.value as OrderStatus);
                          if (!res.ok) setVerifyError(res.error || 'Status transition blocked.');
                        }}
                        className="h-9 rounded-lg border border-line bg-bg px-3 text-xs text-ink"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Products & Approvals */}
        {tab === 'products' && (
          <div className="space-y-3">
            {state.products.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={p.approvalStatus === 'approved' ? 'text-ok font-semibold' : p.approvalStatus === 'pending' ? 'text-warn font-semibold' : 'text-bad font-semibold'}>
                      {p.approvalStatus.toUpperCase()}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="text-muted">{p.sellerStoreName}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-ink">{p.title}</h3>
                  <p className="font-mono text-muted tabular-nums">
                    {formatPkr(p.pricePkr)} (-{p.discountPercent}%) · Stock: {p.stock}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {p.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => adminUpdateProduct(p.id, { approvalStatus: 'approved' })}
                      className="rounded-lg bg-ok px-3 py-1.5 font-semibold text-on-accent cursor-pointer"
                    >
                      Approve Listing
                    </button>
                  )}
                  {p.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => adminUpdateProduct(p.id, { approvalStatus: 'rejected' })}
                      className="rounded-lg border border-bad/30 px-3 py-1.5 font-semibold text-bad cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => adminUpdateProduct(p.id, { isFeatured: !p.isFeatured })}
                    className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                      p.isFeatured ? 'border-accent text-accent' : 'border-line text-muted'
                    }`}
                  >
                    {p.isFeatured ? 'Featured' : 'Mark Featured'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Users & Sellers */}
        {tab === 'users' && (
          <div className="space-y-3">
            {state.users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4 text-xs">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {u.name} {u.storeName && <span className="text-accent">· {u.storeName}</span>}
                  </p>
                  <p className="text-muted">
                    {u.email} · Role: {u.role.toUpperCase()} · Seller Status: {u.sellerStatus.toUpperCase()}
                    {u.isSuspended && <span className="ml-2 text-bad font-semibold">SUSPENDED</span>}
                  </p>
                </div>
                {u.id !== currentUser.id && (
                  <div className="flex flex-wrap gap-2">
                    {u.sellerStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() => adminUpdateUser(u.id, { sellerStatus: 'approved' })}
                        className="rounded-lg bg-ok px-3 py-1.5 font-semibold text-on-accent cursor-pointer"
                      >
                        Approve Seller
                      </button>
                    )}
                    {u.sellerStatus === 'approved' && (
                      <button
                        type="button"
                        onClick={() => adminUpdateUser(u.id, { sellerStatus: 'suspended' })}
                        className="rounded-lg border border-warn/30 px-3 py-1.5 font-semibold text-warn cursor-pointer"
                      >
                        Suspend Seller
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => adminUpdateUser(u.id, { isSuspended: !u.isSuspended })}
                      className="rounded-lg border border-line px-3 py-1.5 font-semibold text-ink hover:text-ink cursor-pointer"
                    >
                      {u.isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Categories & Promos */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Product Categories</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  adminAddCategory(catName, catDesc, 'Authorized publisher-compliant items only.');
                  setCatName('');
                  setCatDesc('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  required
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="New category name"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-xs text-ink"
                />
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-xs text-ink"
                />
                <button type="submit" className="rounded-lg bg-accent text-on-accent px-3 text-xs font-semibold cursor-pointer">
                  Add
                </button>
              </form>
              <div className="space-y-2">
                {state.categories.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-xs">
                    <div>
                      <p className="font-semibold text-ink">{c.name}</p>
                      <p className="text-muted">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminToggleCategory(c.id)}
                      className={`rounded-lg border px-3 py-1 font-semibold cursor-pointer shrink-0 ${
                        c.isActive ? 'border-ok/30 text-ok' : 'border-line text-muted'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Promotions &amp; Discount Codes</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  adminAddPromo({
                    code: promoCode,
                    type: promoType,
                    value: promoValue,
                    minOrderPkr: promoMin,
                    description: `${promoValue}${promoType === 'percent' ? '%' : ' PKR'} off min PKR ${promoMin}`,
                  });
                  setPromoCode('');
                }}
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                <input
                  required
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="CODE"
                  className="h-9 rounded-lg border border-line bg-surface px-3 font-mono text-xs text-ink"
                />
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')}
                  className="h-9 rounded-lg border border-line bg-surface px-2 text-xs text-ink"
                >
                  <option value="percent">% Off</option>
                  <option value="fixed">PKR Off</option>
                </select>
                <input
                  type="number"
                  value={promoValue}
                  onChange={(e) => setPromoValue(Number(e.target.value))}
                  className="h-9 rounded-lg border border-line bg-surface px-2 font-mono text-xs text-ink"
                />
                <input
                  type="number"
                  value={promoMin}
                  onChange={(e) => setPromoMin(Number(e.target.value))}
                  placeholder="Min PKR"
                  className="h-9 rounded-lg border border-line bg-surface px-2 font-mono text-xs text-ink"
                />
                <button type="submit" className="rounded-lg bg-accent text-on-accent px-3 text-xs font-semibold cursor-pointer">
                  Create
                </button>
              </form>
              <div className="space-y-2">
                {state.promotions.map((pr) => (
                  <div key={pr.id} className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-xs">
                    <div>
                      <p className="font-mono font-bold text-ink">{pr.code}</p>
                      <p className="text-muted">{pr.description} · Used {pr.usageCount} times</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminTogglePromo(pr.id)}
                      className={`rounded-lg border px-3 py-1 font-semibold cursor-pointer ${
                        pr.isActive ? 'border-ok/30 text-ok' : 'border-line text-muted'
                      }`}
                    >
                      {pr.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Withdrawals */}
        {tab === 'withdrawals' && (
          <div className="space-y-3">
            {state.withdrawals.map((w) => (
              <div key={w.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4 text-xs">
                <div>
                  <p className="font-semibold text-ink">
                    {w.storeName} · <span className="font-mono">{formatPkr(w.amountPkr)}</span>
                  </p>
                  <p className="text-muted">
                    {w.payoutMethod}: {w.payoutAccount} · {formatShortDate(w.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-accent font-semibold mr-2">{w.status}</span>
                  {w.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => adminUpdateWithdrawal(w.id, 'Paid', 'Settled via merchant payout')}
                        className="rounded-lg bg-ok px-3 py-1.5 font-semibold text-on-accent cursor-pointer"
                      >
                        Mark Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => adminUpdateWithdrawal(w.id, 'Rejected', 'Account details mismatch')}
                        className="rounded-lg border border-bad/30 px-3 py-1.5 font-semibold text-bad cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Support Tickets & Complaints */}
        {tab === 'tickets' && (
          <div className="space-y-4">
            {state.tickets.map((t) => (
              <div key={t.id} className="rounded-lg border border-line bg-surface p-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-accent">{t.ticketNumber} · {t.type}</span>
                  <span className="font-semibold text-ink">{t.status}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-ink">{t.subject}</h3>
                <p className="mt-1 text-ink">{t.message}</p>
                <p className="mt-1 text-muted">From: {t.name} ({t.email}) {t.orderNumber && `· Order ${t.orderNumber}`}</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={ticketReplies[t.id] ?? t.adminReply}
                    onChange={(e) => setTicketReplies({ ...ticketReplies, [t.id]: e.target.value })}
                    placeholder="Write support reply..."
                    className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => adminUpdateTicket(t.id, 'Resolved', ticketReplies[t.id] ?? t.adminReply)}
                    className="rounded-lg bg-accent text-on-accent px-4 py-2 font-semibold cursor-pointer"
                  >
                    Reply &amp; Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Website Content & Commission Settings */}
        {tab === 'settings' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpdateSettings({
                heroHeadline,
                announcementBanner: announcement,
                commissionRate,
                whatsappNumber,
              });
            }}
            className="max-w-2xl space-y-4 rounded-lg border border-line bg-surface p-6"
          >
            <h2 className="font-display text-lg font-bold text-ink">Storefront Content &amp; Commission</h2>
            <div>
              <label className="block text-xs text-ink">Hero Headline</label>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-ink">Top Announcement Banner</label>
              <input
                type="text"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-ink">Platform Commission (%)</label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs text-ink">WhatsApp Support Number</label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Save Store Settings
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
