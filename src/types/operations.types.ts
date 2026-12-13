import type { UserRole } from './user.types';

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

export interface ServiceablePincode {
  pincode: string;
  area: string;
  city: string;
  etaMinutes: number;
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
  serviceablePincodes: ServiceablePincode[];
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
