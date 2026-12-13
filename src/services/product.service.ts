import {
  categoriesStorage,
  generateId,
  ordersStorage,
  productsStorage,
  reviewsStorage,
  sellersStorage,
} from '@/lib/storage';
import { createProductSvg } from '@/lib/seed/productArt';
import { slugify } from '@/lib/utils/format';
import { inventoryService } from './inventory.service';
import { notificationService } from './notification.service';
import type { Product, ProductApprovalStatus, ProductReview } from '@/types';

export interface ProductQueryOptions {
  search?: string;
  categorySlug?: string;
  categoryId?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'discount';
  page?: number;
  pageSize?: number;
}

export const productService = {
  getAllRaw(includeArchived = false): Product[] {
    const all = productsStorage.getAll();
    return includeArchived ? all : all.filter((p) => !p.isArchived);
  },

  getBuyerCatalog(): Product[] {
    const sellers = new Map(sellersStorage.getAll().map((s) => [s.id, s]));
    const categories = new Map(categoriesStorage.getAll().map((c) => [c.id, c]));
    return productsStorage.getAll().filter((p) => {
      if (p.isArchived) return false;
      const seller = sellers.get(p.sellerId);
      const cat = categories.get(p.categoryId);
      return (
        p.approvalStatus === 'APPROVED' &&
        p.isPublished &&
        (!seller || (seller.approvalStatus === 'APPROVED' && seller.storeActive)) &&
        (!cat || cat.isActive)
      );
    });
  },

  isProductPurchasable(productId: string): { ok: boolean; product?: Product; reason?: string } {
    const product = productsStorage.findById(productId);
    if (!product || product.isArchived) {
      return { ok: false, reason: 'Product is no longer available.' };
    }
    if (product.approvalStatus !== 'APPROVED' || !product.isPublished) {
      return { ok: false, product, reason: `"${product.name}" is currently unpublished.` };
    }
    const seller = sellersStorage.findById(product.sellerId);
    if (seller && (seller.approvalStatus !== 'APPROVED' || !seller.storeActive)) {
      return { ok: false, product, reason: `Seller "${seller.storeName}" is currently inactive.` };
    }
    const category = categoriesStorage.findById(product.categoryId);
    if (category && !category.isActive) {
      return { ok: false, product, reason: `Category "${category.name}" is inactive.` };
    }
    if (product.stock <= 0) {
      return { ok: false, product, reason: `"${product.name}" is out of stock.` };
    }
    return { ok: true, product };
  },

  queryBuyerCatalog(opts: ProductQueryOptions = {}) {
    let items = this.getBuyerCatalog();

    if (opts.categoryId) {
      items = items.filter((p) => p.categoryId === opts.categoryId);
    }
    if (opts.categorySlug) {
      const cat = categoriesStorage.findBySlug(opts.categorySlug);
      if (cat) items = items.filter((p) => p.categoryId === cat.id);
    }
    if (opts.search && opts.search.trim()) {
      const q = opts.search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (opts.brands && opts.brands.length > 0) {
      const set = new Set(opts.brands.map((b) => b.toLowerCase()));
      items = items.filter((p) => set.has(p.brand.toLowerCase()));
    }
    if (typeof opts.minPrice === 'number') {
      items = items.filter((p) => p.sellingPrice >= opts.minPrice!);
    }
    if (typeof opts.maxPrice === 'number') {
      items = items.filter((p) => p.sellingPrice <= opts.maxPrice!);
    }
    if (typeof opts.minRating === 'number' && opts.minRating > 0) {
      items = items.filter((p) => p.rating >= opts.minRating!);
    }
    if (opts.inStockOnly) {
      items = items.filter((p) => p.stock > 0);
    }

    switch (opts.sortBy) {
      case 'price_asc':
        items.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price_desc':
        items.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'rating':
        items.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        items.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      default:
        items.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    const total = items.length;
    const pageSize = opts.pageSize ?? 12;
    const page = Math.max(1, opts.page ?? 1);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const sliced = items.slice((page - 1) * pageSize, page * pageSize);

    return { items: sliced, total, page, pageSize, totalPages };
  },

  getBySeller(sellerId: string, includeArchived = false): Product[] {
    return productsStorage
      .getAll()
      .filter((p) => p.sellerId === sellerId && (includeArchived || !p.isArchived));
  },

  getBySlug(slug: string): Product | undefined {
    const found = productsStorage.findBySlug(slug);
    return found && !found.isArchived ? found : undefined;
  },

  getById(id: string): Product | undefined {
    return productsStorage.findById(id);
  },

  createProduct(
    input: {
      name: string;
      sku: string;
      brand: string;
      categoryId: string;
      unit: string;
      mrp: number;
      sellingPrice: number;
      stock: number;
      description: string;
      imageUrl?: string;
    },
    sellerId: string,
    autoApprove = false
  ): Product {
    if (input.mrp <= 0 || input.sellingPrice < 0 || input.sellingPrice > input.mrp) {
      throw new Error('Invalid product pricing: MRP must be positive and selling price <= MRP.');
    }

    const now = new Date().toISOString();
    const id = generateId('prd');
    const initialStock = Math.max(0, Math.floor(input.stock));
    const discountPercent = Math.max(
      0,
      Math.round(((input.mrp - input.sellingPrice) / input.mrp) * 100)
    );
    const image =
      input.imageUrl && input.imageUrl.trim().length > 0
        ? input.imageUrl.trim()
        : createProductSvg(input.name, {
            bg1: '#059669',
            bg2: '#065f46',
            accent: '#34d399',
            shape: 'fruit',
          });

    const product: Product = {
      id,
      name: input.name.trim(),
      slug: `${slugify(input.name)}-${id.slice(-4)}`,
      sku: input.sku.trim().toUpperCase(),
      description: input.description.trim(),
      brand: input.brand.trim(),
      categoryId: input.categoryId,
      sellerId,
      images: [image],
      mrp: input.mrp,
      sellingPrice: input.sellingPrice,
      discountPercent,
      unit: input.unit.trim(),
      rating: 4.5,
      reviewCount: 0,
      stock: initialStock,
      approvalStatus: autoApprove ? 'APPROVED' : 'PENDING_APPROVAL',
      status: autoApprove ? (initialStock > 0 ? 'ACTIVE' : 'OUT_OF_STOCK') : 'PENDING_APPROVAL',
      isPublished: autoApprove,
      isArchived: false,
      tags: [input.brand.trim().toLowerCase()],
      createdAt: now,
      updatedAt: now,
    };

    productsStorage.upsert(product);

    const seller = sellersStorage.findById(sellerId);
    inventoryService.initializeProductStock({
      productId: id,
      sellerId,
      warehouseId: 'wh_1',
      initialQuantity: initialStock,
      actorId: seller?.userId ?? sellerId,
      actorRole: autoApprove ? 'ADMIN' : 'SELLER',
    });

    if (!autoApprove) {
      notificationService.notify({
        recipientRole: 'ADMIN',
        title: 'New Product Submitted for Approval',
        message: `"${product.name}" (${product.sku}) was submitted by ${seller?.storeName ?? 'Seller'} and awaits review.`,
        type: 'APPROVAL',
        linkUrl: '/admin/products',
      });
    }

    return productsStorage.findById(id) ?? product;
  },

  updateProduct(
    id: string,
    patch: Partial<
      Pick<
        Product,
        | 'name'
        | 'sku'
        | 'brand'
        | 'categoryId'
        | 'unit'
        | 'mrp'
        | 'sellingPrice'
        | 'stock'
        | 'description'
        | 'isPublished'
        | 'isFeatured'
        | 'isDeal'
        | 'isTrending'
      >
    >,
    ownerSellerId?: string,
    actor?: { id: string; role: 'ADMIN' | 'SELLER' }
  ): { ok: boolean; product?: Product; error?: string } {
    const existing = productsStorage.findById(id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    if (ownerSellerId && existing.sellerId !== ownerSellerId) {
      return { ok: false, error: 'Unauthorized: You cannot modify another seller’s product.' };
    }

    const mrp = patch.mrp ?? existing.mrp;
    const sellingPrice = patch.sellingPrice ?? existing.sellingPrice;
    if (mrp <= 0 || sellingPrice < 0) {
      return { ok: false, error: 'Prices must be valid non-negative numbers.' };
    }
    if (sellingPrice > mrp) {
      return { ok: false, error: 'Selling price cannot exceed MRP.' };
    }
    const discountPercent = Math.max(0, Math.round(((mrp - sellingPrice) / mrp) * 100));

    const updated = productsStorage.update(id, (p) => {
      const nextPublished = patch.isPublished ?? p.isPublished;
      const nextStatus =
        p.isArchived
          ? 'ARCHIVED'
          : p.approvalStatus !== 'APPROVED'
            ? p.approvalStatus
            : p.stock === 0
              ? 'OUT_OF_STOCK'
              : nextPublished
                ? 'ACTIVE'
                : 'INACTIVE';

      return {
        ...p,
        ...patch,
        mrp,
        sellingPrice,
        discountPercent,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
    });

    if (updated && patch.stock !== undefined) {
      const stockRes = inventoryService.setAvailableStock({
        productId: id,
        targetAvailable: patch.stock,
        actorId: actor?.id ?? ownerSellerId ?? existing.sellerId,
        actorRole: actor?.role ?? (ownerSellerId ? 'SELLER' : 'ADMIN'),
        reason: `Stock edited via ${ownerSellerId ? 'Seller' : 'Admin'} product form`,
      });
      if (!stockRes.ok) {
        return { ok: false, error: stockRes.error };
      }
    }

    return { ok: true, product: productsStorage.findById(id) ?? updated ?? existing };
  },

  setApprovalStatus(
    id: string,
    status: ProductApprovalStatus,
    adminId: string,
    adminName: string,
    rejectionReason?: string
  ): Product | null {
    const updated = productsStorage.update(id, (p) => ({
      ...p,
      approvalStatus: status,
      status:
        status === 'APPROVED'
          ? p.stock > 0
            ? 'ACTIVE'
            : 'OUT_OF_STOCK'
          : status,
      rejectionReason: status === 'REJECTED' ? rejectionReason : undefined,
      isPublished: status === 'APPROVED',
      updatedAt: new Date().toISOString(),
    }));

    if (updated) {
      const seller = sellersStorage.findById(updated.sellerId);
      notificationService.notify({
        recipientUserId: seller?.userId,
        recipientRole: 'SELLER',
        title: `Product ${status === 'APPROVED' ? 'Approved' : 'Updated'}`,
        message: `"${updated.name}" status changed to ${status}.`,
        type: 'APPROVAL',
        linkUrl: '/seller/products',
      });
      notificationService.logAudit({
        actorId: adminId,
        actorName: adminName,
        actorRole: 'ADMIN',
        action: `PRODUCT_${status}`,
        entityType: 'PRODUCT',
        entityId: id,
        details: `${updated.name} marked ${status}${rejectionReason ? `: ${rejectionReason}` : ''}`,
      });
    }
    return updated;
  },

  deleteProduct(
    id: string,
    ownerSellerId?: string
  ): { ok: boolean; archived?: boolean; error?: string } {
    const existing = productsStorage.findById(id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    if (ownerSellerId && existing.sellerId !== ownerSellerId) {
      return { ok: false, error: 'Unauthorized: Cannot delete another seller’s product.' };
    }

    const hasOrders = ordersStorage
      .getAll()
      .some((o) => o.items.some((item) => item.productId === id));

    if (hasOrders) {
      // Preserve historical order references by archiving instead of hard-deleting
      productsStorage.update(id, (p) => ({
        ...p,
        isArchived: true,
        isPublished: false,
        status: 'ARCHIVED',
        updatedAt: new Date().toISOString(),
      }));
      return { ok: true, archived: true };
    }

    productsStorage.delete(id);
    return { ok: true, archived: false };
  },

  getReviews(productId: string): ProductReview[] {
    return reviewsStorage.findByProductId(productId);
  },

  addReview(input: Omit<ProductReview, 'id' | 'createdAt'>): ProductReview {
    const review: ProductReview = {
      ...input,
      id: generateId('rev'),
      createdAt: new Date().toISOString(),
    };
    reviewsStorage.add(review);

    const allReviews = reviewsStorage.findByProductId(input.productId);
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, allReviews.length);

    productsStorage.update(input.productId, (p) => ({
      ...p,
      rating: Number(avg.toFixed(1)),
      reviewCount: allReviews.length,
    }));

    return review;
  },
};
