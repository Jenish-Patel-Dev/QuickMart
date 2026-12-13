import { categoriesStorage, generateId, productsStorage } from '@/lib/storage';
import { createProductSvg } from '@/lib/seed/productArt';
import { slugify } from '@/lib/utils/format';
import type { Category } from '@/types';

export const categoryService = {
  getAll(activeOnly = false): Category[] {
    const all = categoriesStorage.getAll();
    return activeOnly ? all.filter((c) => c.isActive) : all;
  },

  getBySlug(slug: string): Category | undefined {
    return categoriesStorage.findBySlug(slug);
  },

  create(input: {
    name: string;
    description: string;
    icon?: string;
    sortOrder?: number;
    isActive?: boolean;
  }): Category {
    const now = new Date().toISOString();
    const existing = categoriesStorage.getAll();
    const cat: Category = {
      id: generateId('cat'),
      name: input.name.trim(),
      slug: slugify(input.name),
      description: input.description.trim(),
      image: createProductSvg(input.name, {
        bg1: '#10b981',
        bg2: '#047857',
        accent: '#34d399',
        shape: 'fruit',
      }),
      icon: input.icon ?? 'Package',
      sortOrder: input.sortOrder ?? existing.length + 1,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    categoriesStorage.upsert(cat);
    return cat;
  },

  update(
    id: string,
    patch: Partial<Pick<Category, 'name' | 'description' | 'sortOrder' | 'isActive' | 'icon'>>
  ): Category | null {
    return categoriesStorage.update(id, (c) => ({
      ...c,
      ...patch,
      slug: patch.name ? slugify(patch.name) : c.slug,
      updatedAt: new Date().toISOString(),
    }));
  },

  safeDelete(id: string): { ok: boolean; error?: string } {
    const linkedProducts = productsStorage.getAll().filter((p) => p.categoryId === id);
    if (linkedProducts.length > 0) {
      return {
        ok: false,
        error: `Cannot delete category: ${linkedProducts.length} product(s) still belong to it. Reassign or remove those products first.`,
      };
    }
    const deleted = categoriesStorage.delete(id);
    return deleted ? { ok: true } : { ok: false, error: 'Category not found.' };
  },
};
