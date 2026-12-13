import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem } from './storageManager';
import type { ProductReview } from '@/types';

export const reviewsStorage = {
  getAll: (): ProductReview[] =>
    getAll<ProductReview>(STORAGE_KEYS.REVIEWS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveAll: (reviews: ProductReview[]) => setItem(STORAGE_KEYS.REVIEWS, reviews),
  findByProductId: (productId: string): ProductReview[] =>
    getAll<ProductReview>(STORAGE_KEYS.REVIEWS).filter((r) => r.productId === productId),
  add: (review: ProductReview) => {
    const all = getAll<ProductReview>(STORAGE_KEYS.REVIEWS);
    return setItem(STORAGE_KEYS.REVIEWS, [review, ...all]);
  },
};
