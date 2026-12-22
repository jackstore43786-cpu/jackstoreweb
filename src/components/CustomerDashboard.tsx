import { useState } from 'react';
import { Bell, CheckCircle2, CreditCard, Heart, LifeBuoy, LogOut, Package, Shield, Store, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, formatShortDate, getDiscountedPrice, getOrderStatusStyle } from '../utils/format';
import { ProductCard } from './ProductCard';

type AccountTab = 'profile' | 'orders' | 'payments' | 'saved' | 'notifications' | 'tickets';

export function CustomerDashboard() {
  const {
    state,
    currentUser,
    savedProductIds,
    unreadNotificationsCount,
    login,
    register,
    switchDemoUser,
    logout,
    updateProfile,
    submitPaymentReference,
    markAllNotificationsRead,
    setActiveView,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AccountTab>('orders');
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [tidDrafts, setTidDrafts] = useState<Record<string, string>>({});

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'login') {
      const res = login(email, password);
      if (!res.ok) setAuthError(res.error || 'Sign in failed.');
    } else {
      const res = register({ name, email, phone, password });
      if (!res.ok) setAuthError(res.error || 'Registration failed.');
    }
  };

  if (!currentUser) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="rounded-lg border border-line bg-surface p-7 md:col-span-7">
            <div className="inline-flex rounded-lg border border-line bg-bg p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  authMode === 'login' ? 'bg-accent text-on-accent ' : 'text-muted hover:text-ink'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  authMode === 'register' ? 'bg-accent text-on-accent ' : 'text-muted hover:text-ink'
                }`}
              >
                Create Account
              </button>
            </div>

            <h1 className="font-display text-2xl font-bold text-ink">
              {authMode === 'login' ? 'Sign in to Jack Gaming Store' : 'Register Customer Account'}
            </h1>
            <p className="mt-1 text-xs text-muted">
              Manage orders, payment verification records, saved items, and support tickets.
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-ink">Full Name</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink">Pakistani Phone (+92)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-xs font-medium text-ink">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Password</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              {authError && <p className="text-xs text-bad">{authError}</p>}

              <button
                type="submit"
                className="w-full rounded-lg bg-accent text-on-accent hover:bg-accent-strong py-2.5 text-sm font-semibold cursor-pointer"
              >
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>

          {/* Seeded Role Quick-Switch for Demo & Testing */}
          <div className="rounded-lg border border-line bg-surface p-6 md:col-span-5">
            <h2 className="font-display text-lg font-bold text-ink">Demo accounts</h2>
            <p className="mt-1 text-xs text-muted">
              Try the store as a customer, seller or admin.
            </p>
            <div className="mt-5 space-y-3">
              {[
                { id: 'usr-customer-1', label: 'Customer Account', sub: 'Hamza Tariq · Orders & Wishlist', icon: User },
                { id: 'usr-seller-1', label: 'Verified Seller', sub: 'Jack Official Vault · Inventory & Payouts', icon: Store },
                { id: 'usr-admin-1', label: 'Marketplace Admin', sub: 'Verify Payments, Sellers & Content', icon: Shield },
              ].map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => switchDemoUser(demo.id)}
                    className="flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-3.5 text-left transition hover:border-accent/50 cursor-pointer"
                  >
                    <Icon className="h-5 w-5 text-accent shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{demo.label}</p>
                      <p className="text-xs text-muted">{demo.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const myOrders = state.orders.filter((o) => o.userId === currentUser.id);
  const myPayments = state.paymentRecords.filter((pr) =>
    myOrders.some((o) => o.orderNumber === pr.orderNumber)
  );
  const mySaved = state.products.filter((p) => savedProductIds.includes(p.id));
  const myNotifications = state.notifications.filter((n) => n.userId === currentUser.id);
  const myTickets = state.tickets.filter(
    (t) => t.userId === currentUser.id || t.email.toLowerCase() === currentUser.email.toLowerCase()
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs text-accent font-medium">
            {currentUser.role.toUpperCase()} ACCOUNT · {currentUser.email}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">{currentUser.name}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted mr-1">Switch Role:</span>
          <button
            type="button"
            onClick={() => switchDemoUser('usr-customer-1')}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-accent cursor-pointer"
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => switchDemoUser('usr-seller-1')}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-accent cursor-pointer"
          >
            Seller
          </button>
          <button
            type="button"
            onClick={() => switchDemoUser('usr-admin-1')}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-accent cursor-pointer"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-bad/30 bg-bad/10 px-3.5 py-1.5 text-xs font-semibold text-bad hover:bg-bad/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'orders', label: `My Orders (${myOrders.length})`, icon: Package },
            { id: 'payments', label: `Payment History (${myPayments.length})`, icon: CreditCard },
            { id: 'saved', label: `Saved (${mySaved.length})`, icon: Heart },
            { id: 'notifications', label: `Notifications (${unreadNotificationsCount})`, icon: Bell },
            { id: 'tickets', label: `Support Tickets (${myTickets.length})`, icon: LifeBuoy },
            { id: 'profile', label: 'My Profile', icon: User },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                if (t.id === 'profile') {
                  setProfileName(currentUser.name);
                  setProfilePhone(currentUser.phone);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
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
        {/* Orders & Order History */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {myOrders.length === 0 ? (
              <div className="rounded-lg border border-line bg-surface p-8 text-center">
                <p className="font-semibold text-ink">No orders placed yet</p>
                <button
                  type="button"
                  onClick={() => setActiveView('catalog')}
                  className="mt-4 rounded-lg bg-accent text-on-accent px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Shop Catalog
                </button>
              </div>
            ) : (
              myOrders.map((order) => {
                const style = getOrderStatusStyle(order.status);
                return (
                  <div key={order.id} className="rounded-lg border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
                      <div>
                        <span className="font-mono text-sm font-bold text-ink tabular-nums">
                          {order.orderNumber}
                        </span>
                        <span className="mx-2 text-muted">·</span>
                        <span className="text-xs text-muted">{formatShortDate(order.createdAt)}</span>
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

                    <div className="mt-3 space-y-2 text-xs text-ink">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.productTitle} × {item.quantity}
                          </span>
                          <span className="font-mono tabular-nums">{formatPkr(item.lineTotalPkr)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
                      <div>
                        Gateway: <strong className="text-ink">{order.paymentMethod}</strong> ·{' '}
                        {order.paymentStatus}
                        {order.transactionRef && (
                          <span className="ml-2 font-mono text-accent">TID: {order.transactionRef}</span>
                        )}
                      </div>
                      {order.notes && <span className="font-mono text-ok">{order.notes}</span>}
                    </div>

                    {order.status === 'Pending' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitPaymentReference(order.orderNumber, tidDrafts[order.orderNumber] || '');
                        }}
                        className="mt-3 flex flex-col gap-2 sm:flex-row"
                      >
                        <input
                          type="text"
                          value={tidDrafts[order.orderNumber] || ''}
                          onChange={(e) => setTidDrafts({ ...tidDrafts, [order.orderNumber]: e.target.value })}
                          placeholder="Enter Easypaisa / JazzCash / IBFT TID"
                          className="h-9 flex-1 rounded-lg border border-line bg-bg px-3 font-mono text-xs text-ink"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-accent text-on-accent px-4 py-2 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
                        >
                          Submit Reference
                        </button>
                      </form>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Payment History */}
        {tab === 'payments' && (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            {myPayments.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">
                No verified settlement records yet. Pending transactions appear once confirmed against gateway ledgers.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order ID</th>
                    <th className="px-4 py-3 font-medium">Gateway</th>
                    <th className="px-4 py-3 font-medium">Reference ID</th>
                    <th className="px-4 py-3 font-medium">Verification Source</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {myPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono text-ink tabular-nums">{p.orderNumber}</td>
                      <td className="px-4 py-3 text-ink">{p.gateway}</td>
                      <td className="px-4 py-3 font-mono text-accent">{p.referenceId}</td>
                      <td className="px-4 py-3 text-ok inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {p.verificationSource}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-ink tabular-nums">
                        {formatPkr(p.amountPkr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Saved Products */}
        {tab === 'saved' && (
          <div>
            {mySaved.length === 0 ? (
              <div className="rounded-lg border border-line bg-surface p-8 text-center text-sm text-muted">
                You have no saved products yet. Click the heart icon on any item to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {mySaved.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications */}
        {tab === 'notifications' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-accent hover:text-accent cursor-pointer"
              >
                Mark all as read
              </button>
            </div>
            {myNotifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-lg border p-4 ${
                  n.isRead ? 'border-line bg-surface' : 'border-accent/35 bg-accent/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">{n.title}</span>
                  <span className="text-muted">{formatShortDate(n.createdAt)}</span>
                </div>
                <p className="mt-1 text-xs text-ink">{n.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* Support Tickets */}
        {tab === 'tickets' && (
          <div className="space-y-3">
            {myTickets.length === 0 ? (
              <div className="rounded-lg border border-line bg-surface p-8 text-center">
                <p className="text-sm text-muted">No support tickets submitted.</p>
                <button
                  type="button"
                  onClick={() => setActiveView('support')}
                  className="mt-3 rounded-lg bg-accent text-on-accent px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Open Support Ticket
                </button>
              </div>
            ) : (
              myTickets.map((t) => (
                <div key={t.id} className="rounded-lg border border-line bg-surface p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-accent">{t.ticketNumber} · {t.type}</span>
                    <span className="font-semibold text-ink">{t.status}</span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-semibold text-ink">{t.subject}</h4>
                  <p className="mt-1 text-xs text-ink">{t.message}</p>
                  {t.adminReply && (
                    <div className="mt-3 rounded-lg border border-ok/20 bg-ok/20 p-3 text-xs text-ok">
                      <strong>Support Reply:</strong> {t.adminReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Profile */}
        {tab === 'profile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(profileName, profilePhone);
            }}
            className="max-w-lg space-y-4 rounded-lg border border-line bg-surface p-6"
          >
            <h2 className="font-display text-lg font-bold text-ink">Profile Details</h2>
            <div>
              <label className="block text-xs text-muted">Email</label>
              <input
                disabled
                type="email"
                value={currentUser.email}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-muted"
              />
            </div>
            <div>
              <label className="block text-xs text-ink">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-ink">Pakistani Mobile</label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent text-on-accent px-5 py-2 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
