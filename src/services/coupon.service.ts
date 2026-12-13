import { couponsStorage, generateId, ordersStorage } from '@/lib/storage';
import type { Coupon } from '@/types';

export interface CouponValidationResult {
  valid: boolean;
  coupon?: Coupon;
  discountAmount: number;
  error?: string;
}

export const couponService = {
  getAll(): Coupon[] {
    return couponsStorage.getAll();
  },

  validate(code: string, subtotal: number, customerId?: string): CouponValidationResult {
    const clean = code.trim().toUpperCase();
    if (!clean) return { valid: false, discountAmount: 0, error: 'Enter a coupon code.' };

    const coupon = couponsStorage.findByCode(clean);
    if (!coupon) {
      return { valid: false, discountAmount: 0, error: `Coupon "${clean}" does not exist.` };
    }
    if (!coupon.isActive) {
      return { valid: false, discountAmount: 0, error: `Coupon "${clean}" is currently inactive.` };
    }

    const now = Date.now();
    if (now < new Date(coupon.startDate).getTime()) {
      return { valid: false, discountAmount: 0, error: `Coupon "${clean}" is not active yet.` };
    }
    if (now > new Date(coupon.endDate).getTime()) {
      return { valid: false, discountAmount: 0, error: `Coupon "${clean}" has expired.` };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, discountAmount: 0, error: `Coupon "${clean}" usage limit reached.` };
    }
    if (subtotal < coupon.minOrderAmount) {
      return {
        valid: false,
        discountAmount: 0,
        error: `Minimum order of ₹${coupon.minOrderAmount} required for "${clean}".`,
      };
    }

    if (customerId) {
      const customerUses = ordersStorage
        .getAll()
        .filter(
          (o) =>
            o.customerId === customerId &&
            o.couponCode === coupon.code &&
            o.status !== 'CANCELLED'
        ).length;
      if (customerUses >= coupon.perCustomerLimit) {
        return {
          valid: false,
          discountAmount: 0,
          error: `Per-customer usage limit (${coupon.perCustomerLimit}) reached for "${clean}".`,
        };
      }
    }

    const rawDiscount =
      coupon.discountType === 'FLAT'
        ? coupon.discountValue
        : Math.round((subtotal * coupon.discountValue) / 100);
    const discountAmount = Math.min(rawDiscount, coupon.maxDiscountAmount, subtotal);

    return { valid: true, coupon, discountAmount };
  },

  create(input: Omit<Coupon, 'id' | 'usedCount' | 'createdAt'>): Coupon {
    const coupon: Coupon = {
      ...input,
      id: generateId('cpn'),
      code: input.code.trim().toUpperCase(),
      usedCount: 0,
      createdAt: new Date().toISOString(),
    };
    couponsStorage.upsert(coupon);
    return coupon;
  },

  update(id: string, patch: Partial<Coupon>): Coupon | null {
    return couponsStorage.update(id, (c) => ({
      ...c,
      ...patch,
      code: patch.code ? patch.code.trim().toUpperCase() : c.code,
    }));
  },

  delete(id: string): boolean {
    return couponsStorage.delete(id);
  },
};
