import { cartStorage, productsStorage, settingsStorage } from '@/lib/storage';
import { couponService } from './coupon.service';
import type { CartState, Product } from '@/types';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  mrpTotal: number;
  productSavings: number;
  couponCode?: string;
  couponDiscount: number;
  couponError?: string;
  deliveryFee: number;
  handlingFee: number;
  taxAmount: number;
  totalAmount: number;
}

export const cartService = {
  getCart(): CartState {
    return cartStorage.getCart();
  },

  addItem(productId: string, quantity = 1): { ok: boolean; cart: CartState; error?: string } {
    const product = productsStorage.findById(productId);
    const current = cartStorage.getCart();
    if (!product || !product.isPublished || product.approvalStatus !== 'APPROVED') {
      return { ok: false, cart: current, error: 'Product is unavailable.' };
    }
    if (product.stock <= 0) {
      return { ok: false, cart: current, error: `${product.name} is out of stock.` };
    }

    const existing = current.items.find((i) => i.productId === productId);
    const desiredQty = (existing?.quantity ?? 0) + quantity;
    if (desiredQty > product.stock) {
      return {
        ok: false,
        cart: current,
        error: `Only ${product.stock} unit(s) of ${product.name} available.`,
      };
    }

    const nextItems = existing
      ? current.items.map((i) => (i.productId === productId ? { ...i, quantity: desiredQty } : i))
      : [
          ...current.items,
          {
            productId,
            sellerId: product.sellerId,
            quantity: desiredQty,
            addedAt: new Date().toISOString(),
          },
        ];

    const updated: CartState = {
      ...current,
      items: nextItems,
      updatedAt: new Date().toISOString(),
    };
    cartStorage.saveCart(updated);
    return { ok: true, cart: updated };
  },

  updateQuantity(productId: string, quantity: number): { ok: boolean; cart: CartState; error?: string } {
    const current = cartStorage.getCart();
    if (quantity <= 0) {
      return { ok: true, cart: this.removeItem(productId) };
    }
    const product = productsStorage.findById(productId);
    if (!product) return { ok: false, cart: current, error: 'Product not found.' };
    if (quantity > product.stock) {
      return {
        ok: false,
        cart: current,
        error: `Maximum available stock is ${product.stock}.`,
      };
    }

    const updated: CartState = {
      ...current,
      items: current.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
      updatedAt: new Date().toISOString(),
    };
    cartStorage.saveCart(updated);
    return { ok: true, cart: updated };
  },

  removeItem(productId: string): CartState {
    const current = cartStorage.getCart();
    const updated: CartState = {
      ...current,
      items: current.items.filter((i) => i.productId !== productId),
      updatedAt: new Date().toISOString(),
    };
    cartStorage.saveCart(updated);
    return updated;
  },

  applyCoupon(code: string | undefined, customerId?: string): { ok: boolean; error?: string } {
    const current = cartStorage.getCart();
    if (!code) {
      cartStorage.saveCart({ ...current, appliedCouponCode: undefined, updatedAt: new Date().toISOString() });
      return { ok: true };
    }
    const totals = this.calculateTotals(customerId, code);
    if (totals.couponError) {
      return { ok: false, error: totals.couponError };
    }
    cartStorage.saveCart({
      ...current,
      appliedCouponCode: code.trim().toUpperCase(),
      updatedAt: new Date().toISOString(),
    });
    return { ok: true };
  },

  clearCart(): void {
    const current = cartStorage.getCart();
    cartStorage.saveCart({
      userId: current.userId,
      items: [],
      appliedCouponCode: undefined,
      updatedAt: new Date().toISOString(),
    });
  },

  getDetailedItems(): { product: Product; quantity: number; lineTotal: number }[] {
    const cart = cartStorage.getCart();
    const out: { product: Product; quantity: number; lineTotal: number }[] = [];
    for (const item of cart.items) {
      const product = productsStorage.findById(item.productId);
      if (product) {
        out.push({
          product,
          quantity: item.quantity,
          lineTotal: product.sellingPrice * item.quantity,
        });
      }
    }
    return out;
  },

  calculateTotals(customerId?: string, overrideCouponCode?: string): CartTotals {
    const cart = cartStorage.getCart();
    const settings = settingsStorage.get();
    const detailed = this.getDetailedItems();

    const itemCount = detailed.reduce((sum, d) => sum + d.quantity, 0);
    const subtotal = detailed.reduce((sum, d) => sum + d.product.sellingPrice * d.quantity, 0);
    const mrpTotal = detailed.reduce((sum, d) => sum + d.product.mrp * d.quantity, 0);
    const productSavings = Math.max(0, mrpTotal - subtotal);

    const code = overrideCouponCode ?? cart.appliedCouponCode;
    let couponDiscount = 0;
    let couponError: string | undefined;
    let appliedCode: string | undefined;

    if (code && subtotal > 0) {
      const res = couponService.validate(code, subtotal, customerId);
      if (res.valid) {
        couponDiscount = res.discountAmount;
        appliedCode = res.coupon?.code;
      } else {
        couponError = res.error;
      }
    }

    const afterDiscount = Math.max(0, subtotal - couponDiscount);
    const deliveryFee =
      subtotal === 0 || afterDiscount >= settings.freeDeliveryThreshold
        ? 0
        : settings.deliveryFee;
    const handlingFee = subtotal === 0 ? 0 : settings.handlingFee;
    const taxAmount = Math.round((afterDiscount * settings.taxPercent) / 100);
    const totalAmount = afterDiscount + deliveryFee + handlingFee + taxAmount;

    return {
      itemCount,
      subtotal,
      mrpTotal,
      productSavings,
      couponCode: appliedCode,
      couponDiscount,
      couponError,
      deliveryFee,
      handlingFee,
      taxAmount,
      totalAmount,
    };
  },

  getWishlist(userId = 'guest'): string[] {
    const map = cartStorage.getWishlistMap();
    return map[userId] ?? [];
  },

  toggleWishlist(productId: string, userId = 'guest'): string[] {
    const map = cartStorage.getWishlistMap();
    const current = map[userId] ?? [];
    const exists = current.includes(productId);
    const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
    cartStorage.saveWishlistMap({ ...map, [userId]: next });
    return next;
  },
};
