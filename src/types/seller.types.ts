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
  commissionRate: number;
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
