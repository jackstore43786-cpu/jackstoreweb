import { useEffect, useState } from 'react';
import { ChevronDown, Lock, MessageCircle, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { SupportTicket } from '../types/marketplace';

export function SupportPage() {
  const { state, currentUser, createSupportTicket } = useStore();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [type, setType] = useState<SupportTicket['type']>('General Inquiry');
  const [orderNumber, setOrderNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [createdTicketNumber, setCreatedTicketNumber] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (currentUser) {
      setName((prev) => prev || currentUser.name);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreatedTicketNumber('');
    const res = createSupportTicket({ name, email, type, orderNumber, subject, message });
    if (!res.ok || !res.data) {
      setError(res.error || 'Could not submit ticket.');
      return;
    }
    setCreatedTicketNumber(res.data.ticketNumber);
    setSubject('');
    setMessage('');
    setOrderNumber('');
  };

  const whatsappUrl = `https://wa.me/${state.settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hello Jack Gaming Store Support, I need assistance with my order.'
  )}`;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold text-ink">Support</h1>
        <p className="mt-1 text-sm text-muted">
          Ask a question, report a problem with an order, or request a refund.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Support Ticket & Contact Form */}
        <div className="rounded-lg border border-line bg-surface p-6 sm:p-7 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-ink">Open a Support Ticket</h2>

          <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-accent/25 bg-accent/[0.06] p-3.5 text-xs text-ink">
            <Lock className="mt-0.5 h-4 w-4 text-accent shrink-0" />
            <span>
              Security policy: Never enter PUBG passwords, OTPs, or recovery codes. Share only your Order ID and numeric Player UID if relevant.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink">Your Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink">Request Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as SupportTicket['type'])}
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Order Complaint">Order Complaint</option>
                  <option value="Refund Request">Refund Request</option>
                  <option value="Seller Support">Seller Support</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Order ID (Optional)</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. JGS-20261216-3F91"
                  className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Subject</label>
              <input
                required
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your inquiry or refund request"
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Message</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue and include any Easypaisa/JazzCash reference ID if applicable..."
                className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
              />
            </div>

            {error && <p className="text-xs text-bad">{error}</p>}
            {createdTicketNumber && (
              <p className="rounded-lg border border-ok/30 bg-ok/10 p-3 text-xs text-ok">
                Ticket <strong className="font-mono">{createdTicketNumber}</strong> created. Track replies in Account → Support Tickets.
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-accent text-on-accent hover:bg-accent-strong px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Submit Ticket
            </button>
          </form>
        </div>

        {/* WhatsApp & FAQs */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-ok/25 bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">Direct WhatsApp Support</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink">
              Need fast help verifying a JazzCash, Easypaisa, or Raast IBFT transfer? Reach Jack Gaming Store support directly on WhatsApp.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-ok px-5 py-2.5 text-xs font-semibold text-on-accent transition hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp (+{state.settings.whatsappNumber})
            </a>
          </div>

          <div className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">Frequently Asked Questions</h2>
            <div className="mt-4 divide-y divide-line">
              {state.settings.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left text-xs font-semibold text-ink cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && <p className="mt-2 text-xs leading-relaxed text-muted">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
