import { STORAGE_KEYS } from './storageKeys';
import { deleteById, getAll, setItem, updateById, upsertById } from './storageManager';
import type { Coupon } from '@/types';

export const couponsStorage = {
  getAll: (): Coupon[] => getAll<Coupon>(STORAGE_KEYS.COUPONS),
  saveAll: (coupons: Coupon[]) => setItem(STORAGE_KEYS.COUPONS, coupons),
  findByCode: (code: string): Coupon | undefined =>
    getAll<Coupon>(STORAGE_KEYS.COUPONS).find(
      (c) => c.code.toUpperCase() === code.trim().toUpperCase()
    ),
  upsert: (coupon: Coupon) => upsertById(STORAGE_KEYS.COUPONS, coupon),
  update: (id: string, updater: (c: Coupon) => Coupon) =>
    updateById<Coupon>(STORAGE_KEYS.COUPONS, id, updater),
  delete: (id: string) => deleteById<Coupon>(STORAGE_KEYS.COUPONS, id),
};
