import { generateId, inventoryStorage, ordersStorage, warehouseStorage } from '@/lib/storage';
import { orderService } from './order.service';
import { inventoryService } from './inventory.service';
import { notificationService } from './notification.service';
import type { InventoryRecord, StockTransfer, UserRole, Warehouse } from '@/types';

export const warehouseService = {
  getAll(): Warehouse[] {
    return warehouseStorage.getAll();
  },

  createWarehouse(input: Omit<Warehouse, 'id' | 'createdAt' | 'updatedAt'>): Warehouse {
    const now = new Date().toISOString();
    const wh: Warehouse = {
      ...input,
      id: generateId('wh'),
      createdAt: now,
      updatedAt: now,
    };
    warehouseStorage.upsert(wh);
    return wh;
  },

  updateWarehouse(id: string, patch: Partial<Warehouse>): Warehouse | null {
    return warehouseStorage.update(id, (w) => ({
      ...w,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  },

  startPicking(orderId: string, actor: { id: string; role: UserRole }) {
    return orderService.transitionOrder(orderId, 'PICKING', actor, {
      note: 'Dark store picker assigned',
    });
  },

  completePicking(orderId: string, actor: { id: string; role: UserRole }) {
    // Mark all items picked
    ordersStorage.update(orderId, (o) => ({
      ...o,
      items: o.items.map((item) => ({ ...item, pickedQuantity: item.quantity })),
    }));
    return orderService.transitionOrder(orderId, 'PACKING', actor, {
      note: 'All items picked and verified',
    });
  },

  completePackingAndReady(orderId: string, actor: { id: string; role: UserRole }) {
    const res = orderService.transitionOrder(orderId, 'READY_FOR_PICKUP', actor, {
      note: 'Packed, sealed & staged at dispatch bay',
    });
    if (res.ok && res.order) {
      notificationService.notify({
        recipientRole: 'DELIVERY',
        title: `Order ${res.order.orderNumber} Ready for Pickup`,
        message: `Staged at Dark Store. Available for rider pickup.`,
        type: 'DELIVERY',
        linkUrl: '/delivery/tasks',
      });
    }
    return res;
  },

  getTransfers(): StockTransfer[] {
    return warehouseStorage.getTransfers();
  },

  createTransfer(input: {
    productId: string;
    fromWarehouseId: string;
    toWarehouseId: string;
    quantity: number;
    requestedBy: string;
  }): { ok: boolean; transfer?: StockTransfer; error?: string } {
    if (input.fromWarehouseId === input.toWarehouseId) {
      return { ok: false, error: 'Source and destination warehouses must differ.' };
    }
    if (input.quantity <= 0) {
      return { ok: false, error: 'Transfer quantity must be greater than 0.' };
    }
    const sourceInv = inventoryStorage
      .findByProductId(input.productId)
      .find((r) => r.warehouseId === input.fromWarehouseId);
    if (!sourceInv || sourceInv.availableQuantity < input.quantity) {
      return {
        ok: false,
        error: `Insufficient stock in source warehouse (${sourceInv?.availableQuantity ?? 0} available).`,
      };
    }

    const transfer: StockTransfer = {
      id: generateId('trf'),
      ...input,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    warehouseStorage.upsertTransfer(transfer);
    return { ok: true, transfer };
  },

  completeTransfer(transferId: string, actorId: string): { ok: boolean; error?: string } {
    const trf = warehouseStorage.getTransfers().find((t) => t.id === transferId);
    if (!trf) return { ok: false, error: 'Transfer not found.' };
    if (trf.status === 'COMPLETED') return { ok: false, error: 'Already completed.' };

    const allInv = inventoryStorage.getAll();
    const src = allInv.find(
      (r) => r.productId === trf.productId && r.warehouseId === trf.fromWarehouseId
    );
    if (!src || src.availableQuantity < trf.quantity) {
      return { ok: false, error: 'Insufficient stock in source warehouse to complete transfer.' };
    }

    inventoryService.adjustStock({
      inventoryId: src.id,
      quantityDelta: -trf.quantity,
      type: 'TRANSFER_OUT',
      reason: `Transfer ${trf.id} to warehouse ${trf.toWarehouseId}`,
      actorId,
      actorRole: 'WAREHOUSE',
    });

    const dest = allInv.find(
      (r) => r.productId === trf.productId && r.warehouseId === trf.toWarehouseId
    );
    if (dest) {
      inventoryService.adjustStock({
        inventoryId: dest.id,
        quantityDelta: trf.quantity,
        type: 'TRANSFER_IN',
        reason: `Transfer ${trf.id} from warehouse ${trf.fromWarehouseId}`,
        actorId,
        actorRole: 'WAREHOUSE',
      });
    } else {
      const newRec: InventoryRecord = {
        id: generateId('inv'),
        productId: trf.productId,
        sellerId: src.sellerId,
        warehouseId: trf.toWarehouseId,
        availableQuantity: trf.quantity,
        reservedQuantity: 0,
        reorderThreshold: src.reorderThreshold,
        batchCode: src.batchCode,
        expiryDate: src.expiryDate,
        updatedAt: new Date().toISOString(),
      };
      inventoryStorage.upsert(newRec);
      inventoryService.syncProductTotalStock(trf.productId);
    }

    warehouseStorage.upsertTransfer({
      ...trf,
      status: 'COMPLETED',
      completedAt: new Date().toISOString(),
    });
    return { ok: true };
  },

  getNearExpiryBatches(withinDays = 21): InventoryRecord[] {
    const cutoff = Date.now() + withinDays * 86400_000;
    return inventoryStorage
      .getAll()
      .filter((r) => r.expiryDate && new Date(r.expiryDate).getTime() <= cutoff)
      .sort(
        (a, b) =>
          new Date(a.expiryDate ?? 0).getTime() - new Date(b.expiryDate ?? 0).getTime()
      );
  },
};
