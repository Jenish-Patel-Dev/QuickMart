import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { StockTransfer, Warehouse } from '@/types';

export const warehouseStorage = {
  getAll: (): Warehouse[] => getAll<Warehouse>(STORAGE_KEYS.WAREHOUSES),
  saveAll: (warehouses: Warehouse[]) => setItem(STORAGE_KEYS.WAREHOUSES, warehouses),
  findById: (id: string): Warehouse | undefined =>
    getAll<Warehouse>(STORAGE_KEYS.WAREHOUSES).find((w) => w.id === id),
  upsert: (warehouse: Warehouse) => upsertById(STORAGE_KEYS.WAREHOUSES, warehouse),
  update: (id: string, updater: (w: Warehouse) => Warehouse) =>
    updateById<Warehouse>(STORAGE_KEYS.WAREHOUSES, id, updater),
  getTransfers: (): StockTransfer[] =>
    getAll<StockTransfer>(STORAGE_KEYS.STOCK_TRANSFERS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveTransfers: (transfers: StockTransfer[]) =>
    setItem(STORAGE_KEYS.STOCK_TRANSFERS, transfers),
  upsertTransfer: (transfer: StockTransfer) =>
    upsertById(STORAGE_KEYS.STOCK_TRANSFERS, transfer),
};
