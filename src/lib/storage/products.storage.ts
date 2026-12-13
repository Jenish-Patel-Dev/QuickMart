import { STORAGE_KEYS } from './storageKeys';
import { deleteById, getAll, setItem, updateById, upsertById } from './storageManager';
import type { Product } from '@/types';

export const productsStorage = {
  getAll: (): Product[] => getAll<Product>(STORAGE_KEYS.PRODUCTS),
  saveAll: (products: Product[]) => setItem(STORAGE_KEYS.PRODUCTS, products),
  findById: (id: string): Product | undefined =>
    getAll<Product>(STORAGE_KEYS.PRODUCTS).find((p) => p.id === id),
  findBySlug: (slug: string): Product | undefined =>
    getAll<Product>(STORAGE_KEYS.PRODUCTS).find((p) => p.slug === slug),
  upsert: (product: Product) => upsertById(STORAGE_KEYS.PRODUCTS, product),
  update: (id: string, updater: (p: Product) => Product) =>
    updateById<Product>(STORAGE_KEYS.PRODUCTS, id, updater),
  delete: (id: string) => deleteById<Product>(STORAGE_KEYS.PRODUCTS, id),
};
