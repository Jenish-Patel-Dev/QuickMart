# QuickMart — TypeScript Data Model

All entities reside in `src/types/` and are persisted exclusively in browser `localStorage`.

---

## 1. Roles & Users (`src/types/user.types.ts`)

```ts
export type UserRole =
  | 'BUYER'
  | 'SELLER'
  | 'ADMIN'
  | 'DELIVERY'
  | 'WAREHOUSE'
  | 'SUPPORT';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  avatar?: string;
  demoPassword: string; // Demo only; never used for real security
  sellerId?: string;
  warehouseId?: string;
  deliveryPartnerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoSession {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
  sellerId?: string;
  warehouseId?: string;
  deliveryPartnerId?: string;
  loggedInAt: string;
}
```

---

## 2. Addresses (`src/types/address.types.ts`)

```ts
export interface Address {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  serviceable: boolean;
  createdAt: string;
  updatedAt: string;
}
```

---

## 3. Categories & Products (`src/types/catalog.types.ts`)

```ts
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  parentId?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductApprovalStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED';

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  brand: string;
  categoryId: string;
  sellerId: string;
  images: string[];
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  unit: string; // e.g., "500 g", "1 L", "12 pcs"
  rating: number;
  reviewCount: number;
  stock: number; // Aggregated available stock
  approvalStatus: ProductApprovalStatus;
  rejectionReason?: string;
  isPublished: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  isDeal?: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  orderId?: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  createdAt: string;
}
```

---

## 4. Sellers & Payouts (`src/types/seller.types.ts`)

```ts
export type SellerApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface Seller {
  id: string;
  userId: string;
  storeName: string;
  ownerName: string;
  email: string;
  phone: string;
  businessType: string;
  gstDemoNumber: string;
  panDemoNumber: string;
  kycStatus: 'NOT_SUBMITTED' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';
  approvalStatus: SellerApprovalStatus;
  storeActive: boolean;
  commissionRate: number; // Percentage, e.g., 12
  address: string;
  city: string;
  pincode: string;
  rating: number;
  totalOrdersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SellerPayout {
  id: string;
  sellerId: string;
  grossAmount: number;
  commissionAmount: number;
  refundDeduction: number;
  netAmount: number;
  status: 'PENDING' | 'PROCESSING' | 'PAID';
  referenceId: string;
  requestedAt: string;
  paidAt?: string;
}
```

---

## 5. Warehouses & Inventory (`src/types/warehouse.types.ts`)

```ts
export interface Warehouse {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
  pincodesServed: string[];
  managerUserId?: string;
  managerName: string;
  capacityUnits: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface InventoryRecord {
  id: string;
  productId: string;
  sellerId: string;
  warehouseId: string;
  availableQuantity: number;
  reservedQuantity: number;
  reorderThreshold: number;
  batchCode: string;
  expiryDate?: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  productId: string;
  warehouseId: string;
  type: 'INBOUND' | 'ADJUSTMENT' | 'RESERVE' | 'RELEASE' | 'DEDUCT' | 'TRANSFER_OUT' | 'TRANSFER_IN';
  quantityDelta: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  actorId: string;
  actorRole: UserRole;
  createdAt: string;
}

export interface StockTransfer {
  id: string;
  productId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  quantity: number;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  requestedBy: string;
  createdAt: string;
  completedAt?: string;
}
```

---

## 6. Cart, Coupons, Orders, Payments & Refunds (`src/types/order.types.ts`)

```ts
export interface CartItem {
  productId: string;
  sellerId: string;
  quantity: number;
  addedAt: string;
}

export interface CartState {
  userId: string; // 'guest' when logged out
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

export type DemoPaymentMethod = 'UPI_DEMO' | 'CARD_DEMO' | 'NETBANKING_DEMO' | 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUND_PENDING' | 'REFUNDED';

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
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
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 7. Delivery, Support, Notifications, Settings & Audit (`src/types/operations.types.ts`)

```ts
export interface DeliveryPartner {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  vehicleType: 'BIKE' | 'SCOOTER' | 'EV_CYCLE';
  vehicleNumber: string;
  zone: string;
  isAvailable: boolean;
  approvalStatus: 'PENDING' | 'APPROVED' | 'SUSPENDED';
  activeOrderId?: string;
  completedDeliveries: number;
  rating: number;
  totalEarnings: number;
  incentivesEarned: number;
  createdAt: string;
}

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  isInternalNote: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  orderId?: string;
  orderNumber?: string;
  subject: string;
  category: 'DELIVERY_DELAY' | 'MISSING_ITEM' | 'REFUND' | 'QUALITY' | 'PAYMENT' | 'OTHER';
  priority: TicketPriority;
  status: TicketStatus;
  assignedToId?: string;
  assignedToName?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  recipientUserId?: string;
  recipientRole?: UserRole;
  title: string;
  message: string;
  type: 'ORDER' | 'APPROVAL' | 'INVENTORY' | 'DELIVERY' | 'REFUND' | 'SUPPORT' | 'SYSTEM';
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformSettings {
  brandName: string;
  tagline: string;
  currencyCode: 'INR';
  currencySymbol: '₹';
  taxPercent: number;
  deliveryFee: number;
  handlingFee: number;
  freeDeliveryThreshold: number;
  defaultCommissionPercent: number;
  themeDefault: 'light' | 'dark';
  serviceablePincodes: { pincode: string; area: string; city: string; etaMinutes: number }[];
  rolePermissions: Record<UserRole, string[]>;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}
```
