import {
  generateId,
  ordersStorage,
  paymentsStorage,
} from '@/lib/storage';
import { inventoryService } from './inventory.service';
import { notificationService } from './notification.service';
import { cartService } from './cart.service';
import type {
  Order,
  OrderStatus,
  RefundRequest,
  SellerFulfillmentStatus,
  UserRole,
} from '@/types';

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['ACCEPTED', 'PICKING', 'CANCELLED'],
  ACCEPTED: ['PROCESSING', 'PICKING', 'CANCELLED'],
  PROCESSING: ['PICKING', 'CANCELLED'],
  PICKING: ['PACKING', 'CANCELLED'],
  PACKING: ['READY_FOR_PICKUP'],
  READY_FOR_PICKUP: ['ASSIGNED'],
  ASSIGNED: ['PICKED_UP', 'READY_FOR_PICKUP'],
  PICKED_UP: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['RETURN_REQUESTED'],
  RETURN_REQUESTED: ['RETURNED', 'REFUND_PENDING'],
  RETURNED: ['REFUND_PENDING'],
  CANCELLED: ['REFUND_PENDING'],
  REFUND_PENDING: ['REFUNDED'],
  REFUNDED: [],
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Order Pending',
  CONFIRMED: 'Order Confirmed',
  ACCEPTED: 'Accepted by Seller',
  PROCESSING: 'Seller Preparing',
  PICKING: 'Picking at Dark Store',
  PACKING: 'Packing Completed',
  READY_FOR_PICKUP: 'Ready for Pickup',
  ASSIGNED: 'Delivery Partner Assigned',
  PICKED_UP: 'Picked Up by Rider',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Return / Replacement Requested',
  RETURNED: 'Returned to Warehouse',
  REFUND_PENDING: 'Refund Pending',
  REFUNDED: 'Refunded',
};

export const orderService = {
  getAll(): Order[] {
    return ordersStorage.getAll();
  },

  getById(id: string): Order | undefined {
    return ordersStorage.findById(id);
  },

  getByCustomer(customerId: string): Order[] {
    return ordersStorage.getAll().filter((o) => o.customerId === customerId);
  },

  getBySeller(sellerId: string): Order[] {
    return ordersStorage.getAll().filter((o) => o.sellerIds.includes(sellerId));
  },

  canTransition(current: OrderStatus, next: OrderStatus): boolean {
    return ALLOWED_ORDER_TRANSITIONS[current]?.includes(next) ?? false;
  },

  transitionOrder(
    orderId: string,
    nextStatus: OrderStatus,
    actor: { id: string; role: UserRole | 'SYSTEM'; name?: string },
    options?: {
      note?: string;
      deliveryPartnerId?: string;
      cancellationReason?: string;
      returnReason?: string;
      replacementRequested?: boolean;
    }
  ): { ok: boolean; order?: Order; error?: string } {
    const order = ordersStorage.findById(orderId);
    if (!order) return { ok: false, error: 'Order not found.' };

    if (!this.canTransition(order.status, nextStatus)) {
      return {
        ok: false,
        error: `Invalid order transition from ${order.status} to ${nextStatus}.`,
      };
    }

    const now = new Date().toISOString();

    if (nextStatus === 'CANCELLED') {
      inventoryService.releaseOrderReservation(
        order.items,
        order.id,
        order.orderNumber,
        actor.id,
        actor.role === 'SYSTEM' ? 'ADMIN' : actor.role
      );
    }

    if (nextStatus === 'READY_FOR_PICKUP' || nextStatus === 'DELIVERED') {
      // Idempotent commitment: converts reservedQuantity into ORDER_FULFILLED once
      inventoryService.commitOrderFulfillment(
        order.items,
        order.id,
        order.orderNumber,
        actor.id,
        actor.role
      );
    }

    const previousStatus = order.status;
    const updated = ordersStorage.update(orderId, (o) => {
      const nextPaymentStatus =
        nextStatus === 'CANCELLED' && o.paymentStatus === 'PAID'
          ? 'REFUND_PENDING'
          : nextStatus === 'REFUNDED'
            ? 'REFUNDED'
            : nextStatus === 'DELIVERED' && o.paymentMethod === 'COD'
              ? 'PAID'
              : o.paymentStatus;

      return {
        ...o,
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        deliveryPartnerId:
          options?.deliveryPartnerId !== undefined
            ? options.deliveryPartnerId
            : nextStatus === 'READY_FOR_PICKUP'
              ? undefined
              : o.deliveryPartnerId,
        cancellationReason: options?.cancellationReason ?? o.cancellationReason,
        returnReason: options?.returnReason ?? o.returnReason,
        replacementRequested: options?.replacementRequested ?? o.replacementRequested,
        timeline: [
          ...o.timeline,
          {
            previousStatus,
            status: nextStatus,
            label: STATUS_LABELS[nextStatus],
            note: options?.note,
            actorId: actor.id,
            actorRole: actor.role,
            timestamp: now,
          },
        ],
        updatedAt: now,
      };
    });

    if (!updated) return { ok: false, error: 'Failed to persist order transition.' };

    if (nextStatus === 'CANCELLED' && order.paymentStatus === 'PAID') {
      const existingRefund = paymentsStorage
        .getRefunds()
        .find((r) => r.orderId === updated.id && r.status !== 'REJECTED');
      if (!existingRefund) {
        const refund: RefundRequest = {
          id: generateId('ref'),
          orderId: updated.id,
          orderNumber: updated.orderNumber,
          customerId: updated.customerId,
          customerName: updated.customerName,
          amount: updated.totalAmount,
          reason: options?.cancellationReason ?? 'Cancelled order refund',
          type: 'CANCELLATION',
          status: 'PENDING',
          createdAt: now,
          updatedAt: now,
        };
        paymentsStorage.upsertRefund(refund);
      }
    }

    notificationService.notify({
      recipientUserId: updated.customerId,
      recipientRole: 'BUYER',
      title: `Order ${updated.orderNumber}: ${STATUS_LABELS[nextStatus]}`,
      message: options?.note ?? `Your order status is now ${STATUS_LABELS[nextStatus]}.`,
      type: 'ORDER',
      linkUrl: `/orders/${updated.id}`,
    });

    if (nextStatus === 'ACCEPTED' || nextStatus === 'PROCESSING') {
      notificationService.notify({
        recipientRole: 'WAREHOUSE',
        title: `Order ${updated.orderNumber} Ready for Picking`,
        message: `${updated.items.length} item(s) queued for dark store picking.`,
        type: 'ORDER',
        linkUrl: '/warehouse/picking',
      });
    }

    return { ok: true, order: updated };
  },

  updateSellerFulfillment(
    orderId: string,
    sellerId: string,
    nextSellerStatus: SellerFulfillmentStatus,
    actor: { id: string; role: UserRole; sellerId?: string; name?: string },
    note?: string
  ): { ok: boolean; order?: Order; error?: string } {
    const order = ordersStorage.findById(orderId);
    if (!order) return { ok: false, error: 'Order not found.' };

    if (!order.sellerIds.includes(sellerId)) {
      return { ok: false, error: 'This order does not belong to the specified seller.' };
    }
    if (actor.role === 'SELLER' && actor.sellerId && actor.sellerId !== sellerId) {
      return { ok: false, error: 'Unauthorized: You cannot manage another seller’s fulfillment group.' };
    }

    const now = new Date().toISOString();
    const groups: Record<string, NonNullable<Order['sellerFulfillments']>[string]> = {
      ...(order.sellerFulfillments ?? {}),
    };

    if (!groups[sellerId]) {
      const sellerItems = order.items.filter((i) => i.sellerId === sellerId);
      groups[sellerId] = {
        sellerId,
        sellerName: sellerItems[0]?.sellerName ?? 'Seller',
        status: 'PENDING',
        subtotal: sellerItems.reduce((s, i) => s + i.lineTotal, 0),
        updatedAt: now,
      };
    }

    groups[sellerId] = {
      ...groups[sellerId],
      status: nextSellerStatus,
      note,
      updatedAt: now,
    };

    ordersStorage.update(orderId, (o) => ({
      ...o,
      sellerFulfillments: groups,
      updatedAt: now,
    }));

    const allGroups = Object.values(groups);
    const activeGroups = allGroups.filter((g) => g.status !== 'CANCELLED');

    if (activeGroups.length === 0) {
      return this.transitionOrder(orderId, 'CANCELLED', actor, {
        cancellationReason: note ?? 'Rejected by Seller(s)',
        note: note ?? 'All seller groups cancelled',
      });
    }

    if (nextSellerStatus === 'CANCELLED' && activeGroups.length > 0) {
      // Partial seller cancellation in a multi-seller order: release only that seller's items
      const sellerItems = order.items.filter((i) => i.sellerId === sellerId);
      inventoryService.releaseOrderReservation(
        sellerItems,
        `${order.id}_${sellerId}`,
        order.orderNumber,
        actor.id,
        actor.role
      );
      if (order.paymentStatus === 'PAID') {
        const sellerShare = sellerItems.reduce((s, i) => s + i.lineTotal, 0);
        paymentsStorage.upsertRefund({
          id: generateId('ref'),
          orderId: order.id,
          orderNumber: order.orderNumber,
          customerId: order.customerId,
          customerName: order.customerName,
          amount: Math.min(sellerShare, order.totalAmount),
          reason: `Seller (${groups[sellerId].sellerName}) cancelled item(s): ${note ?? 'Unavailable'}`,
          type: 'CANCELLATION',
          status: 'PENDING',
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    // Derive parent order transition cleanly from seller fulfillment progress
    const everyAcceptedOrHigher = activeGroups.every((g) =>
      ['ACCEPTED', 'PREPARING', 'READY'].includes(g.status)
    );
    const everyPreparingOrReady = activeGroups.every((g) =>
      ['PREPARING', 'READY'].includes(g.status)
    );
    const everyReady = activeGroups.every((g) => g.status === 'READY');

    const latestOrder = ordersStorage.findById(orderId)!;
    if (everyReady && ['CONFIRMED', 'ACCEPTED', 'PROCESSING'].includes(latestOrder.status)) {
      return this.transitionOrder(orderId, 'PICKING', actor, {
        note: 'All seller items prepared & handed to Dark Store picking',
      });
    }
    if (everyPreparingOrReady && latestOrder.status === 'ACCEPTED') {
      return this.transitionOrder(orderId, 'PROCESSING', actor, {
        note: note ?? 'Seller preparing items',
      });
    }
    if (everyAcceptedOrHigher && latestOrder.status === 'CONFIRMED') {
      return this.transitionOrder(orderId, 'ACCEPTED', actor, {
        note: note ?? `Accepted by ${groups[sellerId].sellerName}`,
      });
    }

    return { ok: true, order: ordersStorage.findById(orderId) };
  },

  requestReturnOrReplacement(
    orderId: string,
    customerId: string,
    reason: string,
    isReplacement: boolean
  ): { ok: boolean; error?: string } {
    const order = ordersStorage.findById(orderId);
    if (!order) return { ok: false, error: 'Order not found.' };
    if (order.customerId !== customerId) {
      return { ok: false, error: 'Unauthorized order action.' };
    }
    const res = this.transitionOrder(
      orderId,
      'RETURN_REQUESTED',
      { id: customerId, role: 'BUYER' },
      {
        note: `${isReplacement ? 'Replacement' : 'Return'} requested: ${reason}`,
        returnReason: reason,
        replacementRequested: isReplacement,
      }
    );

    if (res.ok) {
      const now = new Date().toISOString();
      paymentsStorage.upsertRefund({
        id: generateId('ref'),
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        customerName: order.customerName,
        amount: order.totalAmount,
        reason,
        type: isReplacement ? 'REPLACEMENT' : 'RETURN',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      });
      notificationService.notify({
        recipientRole: 'ADMIN',
        title: `${isReplacement ? 'Replacement' : 'Return'} Request — ${order.orderNumber}`,
        message: `${order.customerName}: ${reason}`,
        type: 'REFUND',
        linkUrl: '/admin/refunds',
      });
    }

    return { ok: res.ok, error: res.error };
  },

  reorderToCart(orderId: string): { ok: boolean; added: number; skipped: number } {
    const order = ordersStorage.findById(orderId);
    if (!order) return { ok: false, added: 0, skipped: 0 };
    let added = 0;
    let skipped = 0;
    for (const item of order.items) {
      const res = cartService.addItem(item.productId, item.quantity);
      if (res.ok) added += 1;
      else skipped += 1;
    }
    return { ok: added > 0, added, skipped };
  },
};
