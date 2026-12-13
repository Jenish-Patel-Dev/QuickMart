import { generateId, inventoryStorage, productsStorage } from '@/lib/storage';
import { notificationService } from './notification.service';
import type { InventoryRecord, StockMovement, UserRole } from '@/types';

export const inventoryService = {
  getAll(): InventoryRecord[] {
    return inventoryStorage.getAll();
  },

  getMovements(): StockMovement[] {
    return inventoryStorage.getMovements();
  },

  syncProductTotalStock(productId: string): number {
    const records = inventoryStorage.findByProductId(productId);
    const total = records.reduce((sum, r) => sum + Math.max(0, r.availableQuantity), 0);
    productsStorage.update(productId, (p) => ({
      ...p,
      stock: total,
      updatedAt: new Date().toISOString(),
    }));
    return total;
  },

  adjustStock(input: {
    inventoryId: string;
    quantityDelta: number;
    type: StockMovement['type'];
    reason: string;
    actorId: string;
    actorRole: UserRole | 'SYSTEM';
  }): { ok: boolean; record?: InventoryRecord; error?: string } {
    const list = inventoryStorage.getAll();
    const record = list.find((r) => r.id === input.inventoryId);
    if (!record) return { ok: false, error: 'Inventory record not found.' };

    const nextQty = record.availableQuantity + input.quantityDelta;
    if (nextQty < 0) {
      return {
        ok: false,
        error: `Insufficient stock: available (${record.availableQuantity}) cannot go negative.`,
      };
    }

    const updated = inventoryStorage.update(record.id, (r) => ({
      ...r,
      availableQuantity: nextQty,
      updatedAt: new Date().toISOString(),
    }));

    if (!updated) return { ok: false, error: 'Failed to update inventory.' };

    inventoryStorage.addMovement({
      id: generateId('mov'),
      inventoryId: record.id,
      productId: record.productId,
      warehouseId: record.warehouseId,
      type: input.type,
      quantityDelta: input.quantityDelta,
      previousQuantity: record.availableQuantity,
      newQuantity: nextQty,
      reason: input.reason,
      actorId: input.actorId,
      actorRole: input.actorRole,
      createdAt: new Date().toISOString(),
    });

    this.syncProductTotalStock(record.productId);

    if (nextQty <= record.reorderThreshold) {
      const product = productsStorage.findById(record.productId);
      notificationService.notify({
        recipientRole: 'WAREHOUSE',
        title: nextQty === 0 ? 'Out of Stock Alert' : 'Low Stock Alert',
        message: `${product?.name ?? record.productId} has ${nextQty} unit(s) remaining.`,
        type: 'INVENTORY',
        linkUrl: '/warehouse/inventory',
      });
    }

    return { ok: true, record: updated };
  },

  reserveForOrder(
    items: { productId: string; quantity: number }[],
    orderNumber: string,
    actorId: string
  ): { ok: boolean; error?: string } {
    const allInv = inventoryStorage.getAll();

    // Pre-validate all items before mutating anything
    for (const item of items) {
      const prod = productsStorage.findById(item.productId);
      if (!prod || prod.stock < item.quantity) {
        return {
          ok: false,
          error: `Insufficient stock for "${prod?.name ?? item.productId}". Available: ${prod?.stock ?? 0}.`,
        };
      }
    }

    for (const item of items) {
      const candidates = allInv.filter(
        (r) => r.productId === item.productId && r.availableQuantity > 0
      );
      let remaining = item.quantity;

      for (const rec of candidates) {
        if (remaining <= 0) break;
        const take = Math.min(rec.availableQuantity, remaining);
        inventoryStorage.update(rec.id, (r) => ({
          ...r,
          availableQuantity: r.availableQuantity - take,
          reservedQuantity: r.reservedQuantity + take,
          updatedAt: new Date().toISOString(),
        }));
        inventoryStorage.addMovement({
          id: generateId('mov'),
          inventoryId: rec.id,
          productId: rec.productId,
          warehouseId: rec.warehouseId,
          type: 'RESERVE',
          quantityDelta: -take,
          previousQuantity: rec.availableQuantity,
          newQuantity: rec.availableQuantity - take,
          reason: `Reserved for order ${orderNumber}`,
          actorId,
          actorRole: 'BUYER',
          createdAt: new Date().toISOString(),
        });
        remaining -= take;
      }

      this.syncProductTotalStock(item.productId);
    }

    return { ok: true };
  },

  releaseOrderReservation(
    items: { productId: string; quantity: number }[],
    orderNumber: string,
    actorId: string,
    actorRole: UserRole
  ): void {
    for (const item of items) {
      const records = inventoryStorage.findByProductId(item.productId);
      const target = records[0];
      if (!target) continue;

      const releaseQty = Math.min(item.quantity, Math.max(target.reservedQuantity, item.quantity));
      inventoryStorage.update(target.id, (r) => ({
        ...r,
        availableQuantity: r.availableQuantity + releaseQty,
        reservedQuantity: Math.max(0, r.reservedQuantity - releaseQty),
        updatedAt: new Date().toISOString(),
      }));
      inventoryStorage.addMovement({
        id: generateId('mov'),
        inventoryId: target.id,
        productId: target.productId,
        warehouseId: target.warehouseId,
        type: 'RELEASE',
        quantityDelta: releaseQty,
        previousQuantity: target.availableQuantity,
        newQuantity: target.availableQuantity + releaseQty,
        reason: `Released stock from cancelled order ${orderNumber}`,
        actorId,
        actorRole,
        createdAt: new Date().toISOString(),
      });
      this.syncProductTotalStock(item.productId);
    }
  },
};
