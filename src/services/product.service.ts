import {
  categoriesStorage,
  generateId,
  inventoryStorage,
  productsStorage,
  reviewsStorage,
  sellersStorage,
} from '@/lib/storage';
import { createProductSvg } from '@/lib/seed/productArt';
import { slugify } from '@/lib/utils/format';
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
  getAllRaw(): Product[] {
    return productsStorage.getAll();
  },

  getBuyerCatalog(): Product[] {
    const sellers = new Map(sellersStorage.getAll().map((s) => [s.id, s]));
    const categories = new Map(categoriesStorage.getAll().map((c) => [c.id, c]));
    return productsStorage.getAll().filter((p) => {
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

  getBySeller(sellerId: string): Product[] {
    return productsStorage.getAll().filter((p) => p.sellerId === sellerId);
  },

  getBySlug(slug: string): Product | undefined {
    return productsStorage.findBySlug(slug);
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
    const now = new Date().toISOString();
    const id = generateId('prd');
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
      stock: Math.max(0, Math.floor(input.stock)),
      approvalStatus: autoApprove ? 'APPROVED' : 'PENDING_APPROVAL',
      isPublished: autoApprove,
      tags: [input.brand.trim().toLowerCase()],
      createdAt: now,
      updatedAt: now,
    };

    productsStorage.upsert(product);

    inventoryStorage.upsert({
      id: `inv_${id}`,
      productId: id,
      sellerId,
      warehouseId: 'wh_1',
      availableQuantity: product.stock,
      reservedQuantity: 0,
      reorderThreshold: 12,
      batchCode: `BTH-${id.slice(-4).toUpperCase()}`,
      updatedAt: now,
    });

    if (!autoApprove) {
      notificationService.notify({
        recipientRole: 'ADMIN',
        title: 'New Product Submitted for Approval',
        message: `"${product.name}" (${product.sku}) was submitted by seller and awaits review.`,
        type: 'APPROVAL',
        linkUrl: '/admin/products',
      });
    }

    return product;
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
    ownerSellerId?: string
  ): { ok: boolean; product?: Product; error?: string } {
    const existing = productsStorage.findById(id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    if (ownerSellerId && existing.sellerId !== ownerSellerId) {
      return { ok: false, error: 'Unauthorized: You cannot modify another seller’s product.' };
    }

    const mrp = patch.mrp ?? existing.mrp;
    const sellingPrice = patch.sellingPrice ?? existing.sellingPrice;
    if (sellingPrice > mrp) {
      return { ok: false, error: 'Selling price cannot exceed MRP.' };
    }
    const discountPercent = Math.max(0, Math.round(((mrp - sellingPrice) / mrp) * 100));

    const updated = productsStorage.update(id, (p) => ({
      ...p,
      ...patch,
      mrp,
      sellingPrice,
      discountPercent,
      stock: patch.stock !== undefined ? Math.max(0, Math.floor(patch.stock)) : p.stock,
      updatedAt: new Date().toISOString(),
    }));

    if (updated && patch.stock !== undefined) {
      const invRecords = inventoryStorage.findByProductId(id);
      if (invRecords[0]) {
        inventoryStorage.update(invRecords[0].id, (r) => ({
          ...r,
          availableQuantity: updated.stock,
          updatedAt: new Date().toISOString(),
        }));
      }
    }

    return updated ? { ok: true, product: updated } : { ok: false, error: 'Update failed.' };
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
      rejectionReason: status === 'REJECTED' ? rejectionReason : undefined,
      isPublished: status === 'APPROVED' ? true : false,
      updatedAt: new Date().toISOString(),
    }));

    if (updated) {
      notificationService.notify({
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

  deleteProduct(id: string, ownerSellerId?: string): { ok: boolean; error?: string } {
    const existing = productsStorage.findById(id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    if (ownerSellerId && existing.sellerId !== ownerSellerId) {
      return { ok: false, error: 'Unauthorized: Cannot delete another seller’s product.' };
    }
    productsStorage.delete(id);
    return { ok: true };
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
