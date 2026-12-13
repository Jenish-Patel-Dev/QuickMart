import type { Address } from './address.types';
import type { UserRole } from './user.types';

export interface CartItem {
  productId: string;
  sellerId: string;
  quantity: number;
  addedPrice?: number;
  addedAt: string;
}

export interface CartState {
  userId: string;
  items: CartItem[];
  appliedCouponCode?: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  perCustomerLimit: number;
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'PROCESSING'
  | 'PICKING'
  | 'PACKING'
  | 'READY_FOR_PICKUP'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export type SellerFulfillmentStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'CANCELLED';

export interface SellerFulfillmentGroup {
  sellerId: string;
  sellerName: string;
  status: SellerFulfillmentStatus;
  subtotal: number;
  note?: string;
  updatedAt: string;
}

export type DemoPaymentMethod = 'UPI_DEMO' | 'CARD_DEMO' | 'NETBANKING_DEMO' | 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUND_PENDING' | 'REFUNDED';

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  sku?: string;
  unit: string;
  sellerId: string;
  sellerName: string;
  quantity: number;
  mrp: number;
  unitPrice: number;
  lineTotal: number;
  pickedQuantity?: number;
}

export interface OrderTimelineEvent {
  previousStatus?: OrderStatus;
  status: OrderStatus;
  label: string;
  note?: string;
  actorId: string;
  actorRole: UserRole | 'SYSTEM';
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  warehouseId: string;
  sellerIds: string[];
  sellerFulfillments?: Record<string, SellerFulfillmentGroup>;
  items: OrderItem[];
  subtotal: number;
  productSavings: number;
  couponCode?: string;
  couponDiscount: number;
  deliveryFee: number;
  handlingFee: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: DemoPaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  deliveryPartnerId?: string;
  deliveryOtpDemo: string;
  cancellationReason?: string;
  returnReason?: string;
  replacementRequested?: boolean;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  method: DemoPaymentMethod;
  amount: number;
  type: 'CHARGE' | 'REFUND';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  demoReference: string;
  createdAt: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  reason: string;
  type: 'CANCELLATION' | 'RETURN' | 'REPLACEMENT' | 'SUPPORT_GOODWILL';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSED';
  restockConfirmed?: boolean;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}
