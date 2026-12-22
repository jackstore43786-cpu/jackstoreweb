import type { OrderStatus } from '../types/marketplace';

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function getDiscountedPrice(pricePkr: number, discountPercent: number): number {
  return Math.max(1, Math.round(pricePkr * (1 - discountPercent / 100)));
}

/** UC in a pack, read from its title; 0 when it is not a UC pack. */
export function ucInTitle(title: string): number {
  return Number(/([\d,]+)\s*UC\b/.exec(title)?.[1].replace(/,/g, '') ?? 0);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getOrderStatusStyle(status: OrderStatus): { text: string; bg: string; border: string } {
  switch (status) {
    case 'Completed':
      return { text: 'text-ok', bg: 'bg-ok/10', border: 'border-ok/25' };
    case 'Confirmed':
    case 'Processing':
      return { text: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/25' };
    case 'Payment Processing':
      return { text: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/30' };
    case 'Pending':
      return { text: 'text-warn', bg: 'bg-warn/10', border: 'border-warn/25' };
    case 'Cancelled':
    case 'Refunded':
      return { text: 'text-bad', bg: 'bg-bad/10', border: 'border-bad/25' };
  }
}

export function containsSensitiveAccountTerms(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('pubg password') ||
    lower.includes('recovery code') ||
    lower.includes('account password') ||
    lower.includes('otp code')
  );
}
