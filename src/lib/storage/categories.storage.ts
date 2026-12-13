import { STORAGE_KEYS } from './storageKeys';
import { deleteById, getAll, setItem, updateById, upsertById } from './storageManager';
import type { Category } from '@/types';

export const categoriesStorage = {
  getAll: (): Category[] =>
    getAll<Category>(STORAGE_KEYS.CATEGORIES).sort((a, b) => a.sortOrder - b.sortOrder),
  saveAll: (categories: Category[]) => setItem(STORAGE_KEYS.CATEGORIES, categories),
  findById: (id: string): Category | undefined =>
    getAll<Category>(STORAGE_KEYS.CATEGORIES).find((c) => c.id === id),
  findBySlug: (slug: string): Category | undefined =>
    getAll<Category>(STORAGE_KEYS.CATEGORIES).find((c) => c.slug === slug),
  upsert: (category: Category) => upsertById(STORAGE_KEYS.CATEGORIES, category),
  update: (id: string, updater: (c: Category) => Category) =>
    updateById<Category>(STORAGE_KEYS.CATEGORIES, id, updater),
  delete: (id: string) => deleteById<Category>(STORAGE_KEYS.CATEGORIES, id),
};
