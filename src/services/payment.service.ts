import { generateId, ordersStorage, paymentsStorage } from '@/lib/storage';
import { inventoryService } from './inventory.service';
import { notificationService } from './notification.service';
import type { PaymentTransaction, RefundRequest } from '@/types';

export const paymentService = {
  getTransactions(): PaymentTransaction[] {
    return paymentsStorage.getTransactions();
  },

  getRefunds(): RefundRequest[] {
    return paymentsStorage.getRefunds();
  },

  createRefundRequest(input: {
    orderId: string;
    reason: string;
    type: RefundRequest['type'];
    amount?: number;
  }): { ok: boolean; refund?: RefundRequest; error?: string } {
    const order = ordersStorage.findById(input.orderId);
    if (!order) return { ok: false, error: 'Order not found.' };

    const existing = paymentsStorage
      .getRefunds()
      .find(
        (r) =>
          r.orderId === order.id &&
          (r.status === 'PENDING' || r.status === 'APPROVED' || r.status === 'PROCESSED')
      );
    if (existing) {
      return {
        ok: false,
        error: `A refund (${existing.status}) already exists for order ${order.orderNumber}.`,
      };
    }

    const requestedAmount = input.amount ?? order.totalAmount;
    if (requestedAmount <= 0 || requestedAmount > order.totalAmount) {
      return {
        ok: false,
        error: `Refund amount must be between ₹1 and ₹${order.totalAmount}.`,
      };
    }

    const now = new Date().toISOString();
    const refund: RefundRequest = {
      id: generateId('ref'),
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      customerName: order.customerName,
      amount: requestedAmount,
      reason: input.reason,
      type: input.type,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    paymentsStorage.upsertRefund(refund);
    ordersStorage.update(order.id, (o) => ({
      ...o,
      paymentStatus: 'REFUND_PENDING',
      updatedAt: now,
    }));
    return { ok: true, refund };
  },

  approveRefund(
    refundId: string,
    adminId: string,
    adminName: string,
    note?: string,
    options?: { restockReturnedItems?: boolean }
  ): { ok: boolean; error?: string } {
    const refund = paymentsStorage.getRefunds().find((r) => r.id === refundId);
    if (!refund) return { ok: false, error: 'Refund request not found.' };
    if (refund.status === 'PROCESSED' || refund.status === 'APPROVED') {
      return { ok: false, error: 'Refund already processed.' };
    }

    const order = ordersStorage.findById(refund.orderId);
    const shouldRestock =
      Boolean(options?.restockReturnedItems) &&
      (refund.type === 'RETURN' || refund.type === 'REPLACEMENT');

    const now = new Date().toISOString();
    paymentsStorage.updateRefund(refundId, (r) => ({
      ...r,
      status: 'PROCESSED',
      restockConfirmed: shouldRestock,
      reviewedBy: adminName,
      reviewNote: note ?? 'Approved and processed (Demo Refund)',
      updatedAt: now,
    }));

    if (order) {
      if (shouldRestock) {
        inventoryService.restockReturn(
          order.items,
          order.id,
          order.orderNumber,
          adminId,
          'ADMIN'
        );
      }

      ordersStorage.update(order.id, (o) => ({
        ...o,
        paymentStatus: 'REFUNDED',
        status:
          o.status === 'RETURN_REQUESTED' || o.status === 'RETURNED' || o.status === 'REFUND_PENDING'
            ? 'REFUNDED'
            : o.status,
        timeline: [
          ...o.timeline,
          {
            previousStatus: o.status,
            status: 'REFUNDED',
            label: `Refund Processed (₹${refund.amount})`,
            note: note ?? (shouldRestock ? 'Refund approved & returned items restocked' : 'Demo refund approved by Admin'),
            actorId: adminId,
            actorRole: 'ADMIN',
            timestamp: now,
          },
        ],
        updatedAt: now,
      }));

      paymentsStorage.addTransaction({
        id: generateId('pay'),
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        method: order.paymentMethod,
        amount: refund.amount,
        type: 'REFUND',
        status: 'SUCCESS',
        demoReference: `REF-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: now,
      });
    }

    notificationService.notify({
      recipientUserId: refund.customerId,
      recipientRole: 'BUYER',
      title: `Refund Approved for ${refund.orderNumber}`,
      message: `₹${refund.amount} demo refund has been processed.`,
      type: 'REFUND',
      linkUrl: `/orders/${refund.orderId}`,
    });

    notificationService.logAudit({
      actorId: adminId,
      actorName: adminName,
      actorRole: 'ADMIN',
      action: 'APPROVE_REFUND',
      entityType: 'REFUND',
      entityId: refundId,
      details: `Approved ₹${refund.amount} refund for order ${refund.orderNumber}${shouldRestock ? ' (with restock)' : ''}`,
    });

    return { ok: true };
  },

  rejectRefund(
    refundId: string,
    adminId: string,
    adminName: string,
    note: string
  ): { ok: boolean; error?: string } {
    const updated = paymentsStorage.updateRefund(refundId, (r) => ({
      ...r,
      status: 'REJECTED',
      reviewedBy: adminName,
      reviewNote: note,
      updatedAt: new Date().toISOString(),
    }));
    if (!updated) return { ok: false, error: 'Refund request not found.' };

    const order = ordersStorage.findById(updated.orderId);
    if (order && order.paymentStatus === 'REFUND_PENDING') {
      ordersStorage.update(order.id, (o) => ({
        ...o,
        paymentStatus: o.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        updatedAt: new Date().toISOString(),
      }));
    }

    notificationService.logAudit({
      actorId: adminId,
      actorName: adminName,
      actorRole: 'ADMIN',
      action: 'REJECT_REFUND',
      entityType: 'REFUND',
      entityId: refundId,
      details: `Rejected refund for ${updated.orderNumber}: ${note}`,
    });
    return { ok: true };
  },
};
