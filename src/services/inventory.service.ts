import { generateId, inventoryStorage, productsStorage } from '@/lib/storage';
import { notificationService } from './notification.service';
import type { InventoryRecord, StockMovement, StockMovementType, UserRole } from '@/types';

function computeAvailable(onHand: number, reserved: number): number {
  return Math.max(0, onHand - reserved);
}

export const inventoryService = {
  getAll(): InventoryRecord[] {
    return inventoryStorage.getAll().map((r) => {
      const onHand = typeof r.onHandQuantity === 'number' ? r.onHandQuantity : r.availableQuantity + r.reservedQuantity;
      return {
        ...r,
        onHandQuantity: onHand,
        availableQuantity: computeAvailable(onHand, r.reservedQuantity),
      };
    });
  },

  getMovements(): StockMovement[] {
    return inventoryStorage.getMovements();
  },

  hasOperation(operationKey: string): boolean {
    return inventoryStorage.getMovements().some((m) => m.operationKey === operationKey);
  },

  syncProductTotalStock(productId: string): number {
    const records = inventoryStorage.findByProductId(productId);
    const total = records.reduce((sum, r) => {
      const onHand = typeof r.onHandQuantity === 'number' ? r.onHandQuantity : r.availableQuantity + r.reservedQuantity;
      return sum + computeAvailable(onHand, r.reservedQuantity);
    }, 0);

    productsStorage.update(productId, (p) => {
      let nextStatus = p.status;
      if (!p.isArchived && p.approvalStatus === 'APPROVED') {
        if (total === 0) nextStatus = 'OUT_OF_STOCK';
        else nextStatus = p.isPublished ? 'ACTIVE' : 'INACTIVE';
      }
      return {
        ...p,
        stock: total,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
    });

    return total;
  },

  initializeProductStock(input: {
    productId: string;
    sellerId: string;
    warehouseId?: string;
    initialQuantity: number;
    actorId: string;
    actorRole: UserRole | 'SYSTEM';
  }): InventoryRecord {
    const now = new Date().toISOString();
    const qty = Math.max(0, Math.floor(input.initialQuantity));
    const rec: InventoryRecord = {
      id: `inv_${input.productId}`,
      productId: input.productId,
      sellerId: input.sellerId,
      warehouseId: input.warehouseId ?? 'wh_1',
      onHandQuantity: qty,
      availableQuantity: qty,
      reservedQuantity: 0,
      reorderThreshold: 12,
      batchCode: `BTH-${input.productId.slice(-4).toUpperCase()}`,
      updatedAt: now,
    };
    inventoryStorage.upsert(rec);
    inventoryStorage.addMovement({
      id: generateId('mov'),
      inventoryId: rec.id,
      productId: input.productId,
      warehouseId: rec.warehouseId,
      operationKey: `init_${rec.id}`,
      type: 'INITIAL_STOCK',
      quantityDelta: qty,
      previousQuantity: 0,
      newQuantity: qty,
      reason: 'Initial product stock created',
      actorId: input.actorId,
      actorRole: input.actorRole,
      createdAt: now,
    });
    this.syncProductTotalStock(input.productId);
    return rec;
  },

  setAvailableStock(input: {
    productId: string;
    targetAvailable: number;
    actorId: string;
    actorRole: UserRole | 'SYSTEM';
    reason?: string;
  }): { ok: boolean; error?: string } {
    const cleanTarget = Math.max(0, Math.floor(input.targetAvailable));
    const records = inventoryStorage.findByProductId(input.productId);
    if (records.length === 0) {
      return { ok: false, error: 'Inventory record not found for product.' };
    }
    const currentTotal = records.reduce((s, r) => s + Math.max(0, r.availableQuantity), 0);
    const delta = cleanTarget - currentTotal;
    if (delta === 0) return { ok: true };

    return this.adjustStock({
      inventoryId: records[0].id,
      quantityDelta: delta,
      type: 'STOCK_ADJUSTMENT',
      reason: input.reason ?? `Product stock updated (${currentTotal} → ${cleanTarget})`,
      actorId: input.actorId,
      actorRole: input.actorRole,
    });
  },

  adjustStock(input: {
    inventoryId: string;
    quantityDelta: number;
    type: StockMovementType;
    reason: string;
    actorId: string;
    actorRole: UserRole | 'SYSTEM';
    orderId?: string;
    operationKey?: string;
  }): { ok: boolean; record?: InventoryRecord; error?: string } {
    if (input.operationKey && this.hasOperation(input.operationKey)) {
      const existing = inventoryStorage.getAll().find((r) => r.id === input.inventoryId);
      return { ok: true, record: existing };
    }

    const list = inventoryStorage.getAll();
    const record = list.find((r) => r.id === input.inventoryId);
    if (!record) return { ok: false, error: 'Inventory record not found.' };

    const currentOnHand =
      typeof record.onHandQuantity === 'number'
        ? record.onHandQuantity
        : record.availableQuantity + record.reservedQuantity;
    const currentAvailable = computeAvailable(currentOnHand, record.reservedQuantity);
    const nextOnHand = currentOnHand + input.quantityDelta;
    const nextAvailable = nextOnHand - record.reservedQuantity;

    if (nextAvailable < 0 || nextOnHand < 0) {
      return {
        ok: false,
        error: `Insufficient stock: available (${currentAvailable}) cannot go negative.`,
      };
    }

    const updated = inventoryStorage.update(record.id, (r) => ({
      ...r,
      onHandQuantity: nextOnHand,
      availableQuantity: nextAvailable,
      updatedAt: new Date().toISOString(),
    }));

    if (!updated) return { ok: false, error: 'Failed to update inventory.' };

    inventoryStorage.addMovement({
      id: generateId('mov'),
      inventoryId: record.id,
      productId: record.productId,
      warehouseId: record.warehouseId,
      orderId: input.orderId,
      operationKey: input.operationKey,
      type: input.type,
      quantityDelta: input.quantityDelta,
      previousQuantity: currentAvailable,
      newQuantity: nextAvailable,
      reason: input.reason,
      actorId: input.actorId,
      actorRole: input.actorRole,
      createdAt: new Date().toISOString(),
    });

    this.syncProductTotalStock(record.productId);

    if (nextAvailable <= record.reorderThreshold) {
      const product = productsStorage.findById(record.productId);
      notificationService.notify({
        recipientRole: 'WAREHOUSE',
        title: nextAvailable === 0 ? 'Out of Stock Alert' : 'Low Stock Alert',
        message: `${product?.name ?? record.productId} has ${nextAvailable} unit(s) remaining.`,
        type: 'INVENTORY',
        linkUrl: '/warehouse/inventory',
      });
    }

    return { ok: true, record: updated };
  },

  reserveForOrder(
    items: { productId: string; quantity: number }[],
    orderId: string,
    orderNumber: string,
    actorId: string
  ): { ok: boolean; error?: string } {
    const reserveKey = `reserve_${orderId}`;
    if (this.hasOperation(reserveKey)) {
      return { ok: true };
    }

    const allInv = this.getAll();

    // Pre-validate all items before mutating anything
    for (const item of items) {
      if (item.quantity <= 0) {
        return { ok: false, error: 'Order quantity must be greater than zero.' };
      }
      const prod = productsStorage.findById(item.productId);
      const totalAvail = allInv
        .filter((r) => r.productId === item.productId)
        .reduce((s, r) => s + r.availableQuantity, 0);
      if (!prod || totalAvail < item.quantity) {
        return {
          ok: false,
          error: `Insufficient stock for "${prod?.name ?? item.productId}". Available: ${totalAvail}.`,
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
        const nextReserved = rec.reservedQuantity + take;
        const nextAvailable = computeAvailable(rec.onHandQuantity, nextReserved);

        inventoryStorage.update(rec.id, (r) => ({
          ...r,
          onHandQuantity: rec.onHandQuantity,
          reservedQuantity: nextReserved,
          availableQuantity: nextAvailable,
          updatedAt: new Date().toISOString(),
        }));
        inventoryStorage.addMovement({
          id: generateId('mov'),
          inventoryId: rec.id,
          productId: rec.productId,
          warehouseId: rec.warehouseId,
          orderId,
          operationKey: reserveKey,
          type: 'STOCK_RESERVED',
          quantityDelta: -take,
          previousQuantity: rec.availableQuantity,
          newQuantity: nextAvailable,
          reason: `Reserved ${take} unit(s) for order ${orderNumber}`,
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

  commitOrderFulfillment(
    items: { productId: string; quantity: number }[],
    orderId: string,
    orderNumber: string,
    actorId: string,
    actorRole: UserRole | 'SYSTEM'
  ): void {
    const commitKey = `fulfill_${orderId}`;
    if (this.hasOperation(commitKey)) {
      return;
    }

    for (const item of items) {
      const records = inventoryStorage.findByProductId(item.productId);
      let remaining = item.quantity;

      for (const rec of records) {
        if (remaining <= 0) break;
        const currentOnHand =
          typeof rec.onHandQuantity === 'number'
            ? rec.onHandQuantity
            : rec.availableQuantity + rec.reservedQuantity;
        const commitQty = Math.min(remaining, Math.max(rec.reservedQuantity, 0));
        if (commitQty <= 0) continue;

        const nextReserved = Math.max(0, rec.reservedQuantity - commitQty);
        const nextOnHand = Math.max(nextReserved, currentOnHand - commitQty);
        const nextAvailable = computeAvailable(nextOnHand, nextReserved);

        inventoryStorage.update(rec.id, (r) => ({
          ...r,
          onHandQuantity: nextOnHand,
          reservedQuantity: nextReserved,
          availableQuantity: nextAvailable,
          updatedAt: new Date().toISOString(),
        }));
        inventoryStorage.addMovement({
          id: generateId('mov'),
          inventoryId: rec.id,
          productId: rec.productId,
          warehouseId: rec.warehouseId,
          orderId,
          operationKey: commitKey,
          type: 'ORDER_FULFILLED',
          quantityDelta: -commitQty,
          previousQuantity: currentOnHand,
          newQuantity: nextOnHand,
          reason: `Committed ${commitQty} unit(s) fulfilled for order ${orderNumber}`,
          actorId,
          actorRole,
          createdAt: new Date().toISOString(),
        });
        remaining -= commitQty;
      }

      this.syncProductTotalStock(item.productId);
    }
  },

  releaseOrderReservation(
    items: { productId: string; quantity: number }[],
    orderId: string,
    orderNumber: string,
    actorId: string,
    actorRole: UserRole
  ): void {
    const releaseKey = `release_${orderId}`;
    if (this.hasOperation(releaseKey)) {
      return;
    }

    const wasCommitted = this.hasOperation(`fulfill_${orderId}`);

    for (const item of items) {
      const records = inventoryStorage.findByProductId(item.productId);
      const target = records[0];
      if (!target) continue;

      const currentOnHand =
        typeof target.onHandQuantity === 'number'
          ? target.onHandQuantity
          : target.availableQuantity + target.reservedQuantity;

      if (wasCommitted) {
        // Order had already committed stock -> restore on-hand via STOCK_IN
        const nextOnHand = currentOnHand + item.quantity;
        const nextAvailable = computeAvailable(nextOnHand, target.reservedQuantity);
        inventoryStorage.update(target.id, (r) => ({
          ...r,
          onHandQuantity: nextOnHand,
          availableQuantity: nextAvailable,
          updatedAt: new Date().toISOString(),
        }));
        inventoryStorage.addMovement({
          id: generateId('mov'),
          inventoryId: target.id,
          productId: target.productId,
          warehouseId: target.warehouseId,
          orderId,
          operationKey: releaseKey,
          type: 'STOCK_IN',
          quantityDelta: item.quantity,
          previousQuantity: target.availableQuantity,
          newQuantity: nextAvailable,
          reason: `Restored stock from post-fulfillment cancellation of ${orderNumber}`,
          actorId,
          actorRole,
          createdAt: new Date().toISOString(),
        });
      } else {
        // Release active reservation without exceeding onHandQuantity
        const releaseQty = Math.min(item.quantity, target.reservedQuantity);
        if (releaseQty <= 0) continue;
        const nextReserved = Math.max(0, target.reservedQuantity - releaseQty);
        const nextAvailable = computeAvailable(currentOnHand, nextReserved);
        inventoryStorage.update(target.id, (r) => ({
          ...r,
          onHandQuantity: currentOnHand,
          reservedQuantity: nextReserved,
          availableQuantity: nextAvailable,
          updatedAt: new Date().toISOString(),
        }));
        inventoryStorage.addMovement({
          id: generateId('mov'),
          inventoryId: target.id,
          productId: target.productId,
          warehouseId: target.warehouseId,
          orderId,
          operationKey: releaseKey,
          type: 'STOCK_RELEASED',
          quantityDelta: releaseQty,
          previousQuantity: target.availableQuantity,
          newQuantity: nextAvailable,
          reason: `Released ${releaseQty} reserved unit(s) from cancelled order ${orderNumber}`,
          actorId,
          actorRole,
          createdAt: new Date().toISOString(),
        });
      }

      this.syncProductTotalStock(item.productId);
    }
  },

  restockReturn(
    items: { productId: string; quantity: number }[],
    orderId: string,
    orderNumber: string,
    actorId: string,
    actorRole: UserRole | 'SYSTEM'
  ): void {
    const restockKey = `restock_${orderId}`;
    if (this.hasOperation(restockKey)) {
      return;
    }

    for (const item of items) {
      const records = inventoryStorage.findByProductId(item.productId);
      const target = records[0];
      if (!target) continue;

      const currentOnHand =
        typeof target.onHandQuantity === 'number'
          ? target.onHandQuantity
          : target.availableQuantity + target.reservedQuantity;
      const nextOnHand = currentOnHand + item.quantity;
      const nextAvailable = computeAvailable(nextOnHand, target.reservedQuantity);

      inventoryStorage.update(target.id, (r) => ({
        ...r,
        onHandQuantity: nextOnHand,
        availableQuantity: nextAvailable,
        updatedAt: new Date().toISOString(),
      }));
      inventoryStorage.addMovement({
        id: generateId('mov'),
        inventoryId: target.id,
        productId: target.productId,
        warehouseId: target.warehouseId,
        orderId,
        operationKey: restockKey,
        type: 'RETURN_RESTOCK',
        quantityDelta: item.quantity,
        previousQuantity: target.availableQuantity,
        newQuantity: nextAvailable,
        reason: `Restocked returned item(s) from order ${orderNumber}`,
        actorId,
        actorRole,
        createdAt: new Date().toISOString(),
      });

      this.syncProductTotalStock(item.productId);
    }
  },
};
