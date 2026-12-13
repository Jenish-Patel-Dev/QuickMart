import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { Seller, SellerPayout } from '@/types';

export const sellersStorage = {
  getAll: (): Seller[] => getAll<Seller>(STORAGE_KEYS.SELLERS),
  saveAll: (sellers: Seller[]) => setItem(STORAGE_KEYS.SELLERS, sellers),
  findById: (id: string): Seller | undefined =>
    getAll<Seller>(STORAGE_KEYS.SELLERS).find((s) => s.id === id),
  upsert: (seller: Seller) => upsertById(STORAGE_KEYS.SELLERS, seller),
  update: (id: string, updater: (s: Seller) => Seller) =>
    updateById<Seller>(STORAGE_KEYS.SELLERS, id, updater),
  getPayouts: (): SellerPayout[] => getAll<SellerPayout>(STORAGE_KEYS.PAYOUTS),
  savePayouts: (payouts: SellerPayout[]) => setItem(STORAGE_KEYS.PAYOUTS, payouts),
  upsertPayout: (payout: SellerPayout) => upsertById(STORAGE_KEYS.PAYOUTS, payout),
};
