import { STORAGE_KEYS } from './storageKeys';
import { getItem, setItem } from './storageManager';
import type { CartState } from '@/types';

const DEFAULT_CART: CartState = {
  userId: 'guest',
  items: [],
  updatedAt: new Date(0).toISOString(),
};

export const cartStorage = {
  getCart: (): CartState => getItem<CartState>(STORAGE_KEYS.CART, DEFAULT_CART).data,
  saveCart: (cart: CartState) => setItem(STORAGE_KEYS.CART, cart),
  getWishlistMap: (): Record<string, string[]> =>
    getItem<Record<string, string[]>>(STORAGE_KEYS.WISHLIST, {}).data,
  saveWishlistMap: (map: Record<string, string[]>) =>
    setItem(STORAGE_KEYS.WISHLIST, map),
};
