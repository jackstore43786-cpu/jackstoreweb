export type UserRole = 'customer' | 'seller' | 'admin';
export type SellerStatus = 'none' | 'pending' | 'approved' | 'suspended';
export type PayoutMethod = 'Easypaisa' | 'JazzCash' | 'Bank Transfer';
export type PaymentMethod = 'Easypaisa' | 'JazzCash' | 'Bank Transfer' | 'Card Gateway';
export type OrderStatus =
  | 'Pending'
  | 'Payment Processing'
  | 'Confirmed'
  | 'Processing'
  | 'Completed'
  | 'Cancelled'
  | 'Refunded';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  phone: string;
  password: string;
  role: UserRole;
  sellerStatus: SellerStatus;
  storeName: string;
  storeDescription: string;
  payoutMethod: PayoutMethod;
  payoutAccount: string;
  isSuspended: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  policyNote: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  sellerId: string;
  sellerStoreName: string;
  pricePkr: number;
  priceRangeLabel?: string;
  discountPercent: number;
  stock: number;
  imageUrl: string;
  deliveryType: 'Instant Digital Code' | 'Authorized Player UID Delivery' | 'Tracked Courier (Pakistan)';
  requiresPlayerUid: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  salesCount: number;
  ratingAvg: number;
  ratingCount: number;
  approvalStatus: ApprovalStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productTitle: string;
  userId?: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrderPkr: number;
  description: string;
  isActive: boolean;
  usageCount: number;
}

export interface OrderItem {
  productId: string;
  sellerId: string;
  productTitle: string;
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
}

export interface TrustedPaymentRecord {
  id: string;
  orderNumber: string;
  gateway: PaymentMethod;
  referenceId: string;
  amountPkr: number;
  verifiedByAdmin: string;
  verificationSource: string;
  verifiedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  playerUid: string;
  items: OrderItem[];
  subtotalPkr: number;
  discountPkr: number;
  promoCode: string;
  commissionRate: number;
  commissionPkr: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Awaiting Payment' | 'Submitted - Pending Gateway Verification' | 'Verified Settled' | 'Refunded';
  transactionRef: string;
  gatewayVerified: boolean;
  status: OrderStatus;
  fraudFlag: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Withdrawal {
  id: string;
  sellerId: string;
  sellerName: string;
  storeName: string;
  amountPkr: number;
  payoutMethod: PayoutMethod;
  payoutAccount: string;
  status: 'Pending' | 'Approved' | 'Paid' | 'Rejected';
  adminNote: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId?: string;
  name: string;
  email: string;
  type: 'General Inquiry' | 'Order Complaint' | 'Refund Request' | 'Seller Support';
  orderNumber: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved' | 'Closed';
  adminReply: string;
  createdAt: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteSettings {
  heroHeadline: string;
  heroSubheadline: string;
  announcementBanner: string;
  commissionRate: number;
  whatsappNumber: string;
  faqs: FaqItem[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type ActiveView = 'home' | 'catalog' | 'account' | 'seller' | 'admin' | 'support';
