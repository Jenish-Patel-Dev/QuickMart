import { deliveryStorage, generateId, ordersStorage } from '@/lib/storage';
import { orderService } from './order.service';
import { notificationService } from './notification.service';
import type { DeliveryPartner, UserRole } from '@/types';

export const deliveryService = {
  getAll(): DeliveryPartner[] {
    return deliveryStorage.getAll();
  },

  getById(id: string): DeliveryPartner | undefined {
    return deliveryStorage.findById(id);
  },

  toggleAvailability(partnerId: string): DeliveryPartner | null {
    return deliveryStorage.update(partnerId, (p) => ({
      ...p,
      isAvailable: !p.isAvailable,
    }));
  },

  assignOrderToPartner(
    orderId: string,
    partnerId: string,
    actor: { id: string; role: UserRole }
  ): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    if (!partner) return { ok: false, error: 'Delivery partner not found.' };
    if (partner.approvalStatus !== 'APPROVED') {
      return { ok: false, error: 'Partner must be approved before order assignment.' };
    }

    const res = orderService.transitionOrder(orderId, 'ASSIGNED', actor, {
      deliveryPartnerId: partnerId,
      note: `Assigned to ${partner.name} (${partner.vehicleNumber})`,
    });
    if (!res.ok) return { ok: false, error: res.error };

    deliveryStorage.update(partnerId, (p) => ({
      ...p,
      activeOrderId: orderId,
    }));

    notificationService.notify({
      recipientUserId: partner.userId,
      recipientRole: 'DELIVERY',
      title: `New Delivery Task: ${res.order?.orderNumber}`,
      message: `Pickup from dark store & deliver to ${res.order?.customerName}.`,
      type: 'DELIVERY',
      linkUrl: '/delivery/tasks',
    });

    return { ok: true };
  },

  acceptTask(orderId: string, partnerId: string): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    const order = ordersStorage.findById(orderId);
    if (!partner || !order) return { ok: false, error: 'Order or partner not found.' };
    if (partner.approvalStatus !== 'APPROVED') {
      return { ok: false, error: 'Your delivery partner account must be approved.' };
    }

    if (order.status === 'READY_FOR_PICKUP') {
      return this.assignOrderToPartner(orderId, partnerId, {
        id: partner.userId,
        role: 'DELIVERY',
      });
    }

    if (order.deliveryPartnerId && order.deliveryPartnerId !== partnerId) {
      return { ok: false, error: 'This task is assigned to another delivery partner.' };
    }

    deliveryStorage.update(partnerId, (p) => ({ ...p, activeOrderId: orderId }));
    return { ok: true };
  },

  rejectTask(orderId: string, partnerId: string, reason: string): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    const order = ordersStorage.findById(orderId);
    if (!partner || !order) return { ok: false, error: 'Order or partner not found.' };
    if (order.deliveryPartnerId && order.deliveryPartnerId !== partnerId) {
      return { ok: false, error: 'Unauthorized: Order is not assigned to you.' };
    }

    const res = orderService.transitionOrder(
      orderId,
      'READY_FOR_PICKUP',
      { id: partner.userId, role: 'DELIVERY' },
      { note: `Rejected by ${partner.name}: ${reason}` }
    );
    if (res.ok) {
      deliveryStorage.update(partnerId, (p) => ({
        ...p,
        activeOrderId: p.activeOrderId === orderId ? undefined : p.activeOrderId,
      }));
    }
    return { ok: res.ok, error: res.error };
  },

  confirmPickup(orderId: string, partnerId: string): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    const order = ordersStorage.findById(orderId);
    if (!partner || !order) return { ok: false, error: 'Order or partner not found.' };
    if (order.deliveryPartnerId !== partnerId) {
      return { ok: false, error: 'Unauthorized: You are not assigned to this order.' };
    }

    const res = orderService.transitionOrder(
      orderId,
      'PICKED_UP',
      { id: partner.userId, role: 'DELIVERY' },
      { note: `Picked up by ${partner.name}` }
    );
    return { ok: res.ok, error: res.error };
  },

  markOutForDelivery(orderId: string, partnerId: string): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    const order = ordersStorage.findById(orderId);
    if (!partner || !order) return { ok: false, error: 'Order or partner not found.' };
    if (order.deliveryPartnerId !== partnerId) {
      return { ok: false, error: 'Unauthorized: You are not assigned to this order.' };
    }

    const res = orderService.transitionOrder(
      orderId,
      'OUT_FOR_DELIVERY',
      { id: partner.userId, role: 'DELIVERY' },
      { note: `${partner.name} is en route to customer` }
    );
    return { ok: res.ok, error: res.error };
  },

  completeDeliveryWithOtp(
    orderId: string,
    partnerId: string,
    otpInput: string
  ): { ok: boolean; error?: string } {
    const partner = deliveryStorage.findById(partnerId);
    const order = ordersStorage.findById(orderId);
    if (!partner || !order) return { ok: false, error: 'Order or partner not found.' };
    if (order.deliveryPartnerId !== partnerId) {
      return { ok: false, error: 'Unauthorized: You are not assigned to this order.' };
    }
    if (order.status !== 'OUT_FOR_DELIVERY') {
      return { ok: false, error: `Cannot complete delivery from status ${order.status}.` };
    }

    if (otpInput.trim() !== order.deliveryOtpDemo) {
      return {
        ok: false,
        error: `Invalid demo OTP. Please enter the 4-digit demo OTP (${order.deliveryOtpDemo}).`,
      };
    }

    const res = orderService.transitionOrder(
      orderId,
      'DELIVERED',
      { id: partner.userId, role: 'DELIVERY' },
      { note: 'Delivered with Demo OTP Verification' }
    );
    if (!res.ok) return { ok: false, error: res.error };

    const deliveryFeeEarned = 45;
    const incentive = order.totalAmount >= 400 ? 15 : 0;

    deliveryStorage.update(partnerId, (p) => ({
      ...p,
      activeOrderId: undefined,
      completedDeliveries: p.completedDeliveries + 1,
      totalEarnings: p.totalEarnings + deliveryFeeEarned,
      incentivesEarned: p.incentivesEarned + incentive,
    }));

    return { ok: true };
  },

  addPartner(input: {
    name: string;
    phone: string;
    email: string;
    vehicleType: DeliveryPartner['vehicleType'];
    vehicleNumber: string;
    zone: string;
  }): DeliveryPartner {
    const partner: DeliveryPartner = {
      id: generateId('del'),
      userId: generateId('usr_del'),
      ...input,
      isAvailable: true,
      approvalStatus: 'APPROVED',
      completedDeliveries: 0,
      rating: 5.0,
      totalEarnings: 0,
      incentivesEarned: 0,
      createdAt: new Date().toISOString(),
    };
    deliveryStorage.upsert(partner);
    return partner;
  },

  updateApproval(partnerId: string, approvalStatus: DeliveryPartner['approvalStatus']): DeliveryPartner | null {
    return deliveryStorage.update(partnerId, (p) => ({ ...p, approvalStatus }));
  },
};
