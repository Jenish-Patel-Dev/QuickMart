import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { InventoryRecord, StockMovement } from '@/types';

export const inventoryStorage = {
  getAll: (): InventoryRecord[] => getAll<InventoryRecord>(STORAGE_KEYS.INVENTORY),
  saveAll: (records: InventoryRecord[]) => setItem(STORAGE_KEYS.INVENTORY, records),
  findByProductId: (productId: string): InventoryRecord[] =>
    getAll<InventoryRecord>(STORAGE_KEYS.INVENTORY).filter((r) => r.productId === productId),
  upsert: (record: InventoryRecord) => upsertById(STORAGE_KEYS.INVENTORY, record),
  update: (id: string, updater: (r: InventoryRecord) => InventoryRecord) =>
    updateById<InventoryRecord>(STORAGE_KEYS.INVENTORY, id, updater),
  getMovements: (): StockMovement[] =>
    getAll<StockMovement>(STORAGE_KEYS.STOCK_MOVEMENTS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  addMovement: (movement: StockMovement) => {
    const all = getAll<StockMovement>(STORAGE_KEYS.STOCK_MOVEMENTS);
    return setItem(STORAGE_KEYS.STOCK_MOVEMENTS, [movement, ...all].slice(0, 500));
  },
};
