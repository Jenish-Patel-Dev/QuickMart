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

export type ProductLifecycleStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'OUT_OF_STOCK'
  | 'ARCHIVED';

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
  unit: string;
  rating: number;
  reviewCount: number;
  stock: number;
  approvalStatus: ProductApprovalStatus;
  status?: ProductLifecycleStatus;
  rejectionReason?: string;
  isPublished: boolean;
  isArchived?: boolean;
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
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}
