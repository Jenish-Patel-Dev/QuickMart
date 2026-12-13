import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { Order } from '@/types';

export const ordersStorage = {
  getAll: (): Order[] =>
    getAll<Order>(STORAGE_KEYS.ORDERS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveAll: (orders: Order[]) => setItem(STORAGE_KEYS.ORDERS, orders),
  findById: (id: string): Order | undefined =>
    getAll<Order>(STORAGE_KEYS.ORDERS).find((o) => o.id === id),
  upsert: (order: Order) => upsertById(STORAGE_KEYS.ORDERS, order),
  update: (id: string, updater: (o: Order) => Order) =>
    updateById<Order>(STORAGE_KEYS.ORDERS, id, updater),
};
