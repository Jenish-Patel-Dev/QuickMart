import {
  addressesStorage,
  couponsStorage,
  generateId,
  ordersStorage,
  paymentsStorage,
  sellersStorage,
  usersStorage,
  warehouseStorage,
} from '@/lib/storage';
import { cartService } from './cart.service';
import { inventoryService } from './inventory.service';
import { notificationService } from './notification.service';
import type {
  DemoPaymentMethod,
  Order,
  OrderItem,
  SellerFulfillmentGroup,
} from '@/types';

export interface PlaceOrderInput {
  customerId: string;
  customerName: string;
  customerPhone?: string;
  addressId: string;
  paymentMethod: DemoPaymentMethod;
  couponCode?: string;
}

function nextOrderNumber(): string {
  const existing = ordersStorage.getAll();
  const maxNum = existing.reduce((max, o) => {
    const match = /(\d+)$/.exec(o.orderNumber);
    const n = match ? Number(match[1]) : 1000;
    return Number.isFinite(n) && n > max ? n : max;
  }, 1000);
  return `QM-${maxNum + 1}`;
}

export const checkoutService = {
  placeOrder(input: PlaceOrderInput): { ok: boolean; order?: Order; error?: string } {
    const validation = cartService.validateCart();
    if (!validation.valid) {
      return {
        ok: false,
        error: validation.issues[0] ?? 'Your cart is empty or contains unavailable items.',
      };
    }

    const detailed = validation.validItems;

    const address = addressesStorage.getAll().find((a) => a.id === input.addressId);
    if (!address) {
      return { ok: false, error: 'Please select a valid delivery address.' };
    }

    const totals = cartService.calculateTotals(input.customerId, input.couponCode);
    if (totals.couponError && input.couponCode) {
      return { ok: false, error: totals.couponError };
    }

    const now = new Date().toISOString();
    const orderId = generateId('ord');
    const orderNumber = nextOrderNumber();

    // Reserve stock atomically before finalizing order
    const reservation = inventoryService.reserveForOrder(
      detailed.map((d) => ({ productId: d.product.id, quantity: d.quantity })),
      orderId,
      orderNumber,
      input.customerId
    );
    if (!reservation.ok) {
      return { ok: false, error: reservation.error };
    }

    const sellersMap = new Map(sellersStorage.getAll().map((s) => [s.id, s]));
    const orderItems: OrderItem[] = detailed.map((d) => ({
      productId: d.product.id,
      productName: d.product.name,
      productSlug: d.product.slug,
      productImage: d.product.images[0] ?? '',
      sku: d.product.sku,
      unit: d.product.unit,
      sellerId: d.product.sellerId,
      sellerName: sellersMap.get(d.product.sellerId)?.storeName ?? 'QuickMart Partner',
      quantity: d.quantity,
      mrp: d.product.mrp,
      unitPrice: d.product.sellingPrice,
      lineTotal: d.lineTotal,
    }));

    const sellerFulfillments: Record<string, SellerFulfillmentGroup> = {};
    for (const item of orderItems) {
      const existingGroup = sellerFulfillments[item.sellerId];
      sellerFulfillments[item.sellerId] = {
        sellerId: item.sellerId,
        sellerName: item.sellerName,
        status: 'PENDING',
        subtotal: (existingGroup?.subtotal ?? 0) + item.lineTotal,
        updatedAt: now,
      };
    }

    const user = usersStorage.findById(input.customerId);
    const resolvedPhone = input.customerPhone?.trim() || address.phone || user?.phone || '';

    const warehouses = warehouseStorage.getAll();
    const matchedWh =
      warehouses.find((w) => w.pincodesServed.includes(address.pincode)) ?? warehouses[0];
    const otp = String(Math.floor(1000 + Math.random() * 9000));

    const order: Order = {
      id: orderId,
      orderNumber,
      customerId: input.customerId,
      customerName: input.customerName,
      customerPhone: resolvedPhone,
      deliveryAddress: address,
      warehouseId: matchedWh?.id ?? 'wh_1',
      sellerIds: Array.from(new Set(orderItems.map((i) => i.sellerId))),
      sellerFulfillments,
      items: orderItems,
      subtotal: totals.subtotal,
      productSavings: totals.productSavings,
      couponCode: totals.couponCode,
      couponDiscount: totals.couponDiscount,
      deliveryFee: totals.deliveryFee,
      handlingFee: totals.handlingFee,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
      status: 'CONFIRMED',
      deliveryOtpDemo: otp,
      timeline: [
        {
          previousStatus: 'PENDING',
          status: 'CONFIRMED',
          label: 'Order Confirmed (Demo Checkout)',
          note: `Payment via ${input.paymentMethod.replace('_DEMO', ' (Demo)')}`,
          actorId: input.customerId,
          actorRole: 'BUYER',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    ordersStorage.upsert(order);

    if (input.paymentMethod !== 'COD') {
      paymentsStorage.addTransaction({
        id: generateId('pay'),
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        method: input.paymentMethod,
        amount: order.totalAmount,
        type: 'CHARGE',
        status: 'SUCCESS',
        demoReference: `${input.paymentMethod.split('_')[0]}-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: now,
      });
    }

    if (totals.couponCode) {
      const coupon = couponsStorage.findByCode(totals.couponCode);
      if (coupon) {
        couponsStorage.update(coupon.id, (c) => ({ ...c, usedCount: c.usedCount + 1 }));
      }
    }

    // Notify Buyer, each specific Seller, Warehouse, Admin
    notificationService.notify({
      recipientUserId: order.customerId,
      recipientRole: 'BUYER',
      title: `Order ${order.orderNumber} Confirmed!`,
      message: `Your order of ₹${order.totalAmount} is confirmed. Delivery OTP: ${order.deliveryOtpDemo}.`,
      type: 'ORDER',
      linkUrl: `/orders/${order.id}`,
    });

    order.sellerIds.forEach((sid) => {
      const seller = sellersMap.get(sid);
      const sellerTotal = sellerFulfillments[sid]?.subtotal ?? order.totalAmount;
      if (seller) {
        sellersStorage.update(sid, (s) => ({
          ...s,
          totalOrdersCount: s.totalOrdersCount + 1,
          updatedAt: now,
        }));
      }
      notificationService.notify({
        recipientUserId: seller?.userId,
        recipientRole: 'SELLER',
        title: `New Order ${order.orderNumber}`,
        message: `Received order items worth ₹${sellerTotal} from ${order.customerName}.`,
        type: 'ORDER',
        linkUrl: '/seller/orders',
      });
    });

    notificationService.notify({
      recipientRole: 'WAREHOUSE',
      title: `Incoming Order ${order.orderNumber}`,
      message: `${order.items.length} item(s) assigned to ${matchedWh?.name ?? 'Dark Store'}.`,
      type: 'ORDER',
      linkUrl: '/warehouse/picking',
    });
    notificationService.notify({
      recipientRole: 'ADMIN',
      title: `New Order Placed: ${order.orderNumber}`,
      message: `₹${order.totalAmount} via ${order.paymentMethod}.`,
      type: 'ORDER',
      linkUrl: '/admin/orders',
    });

    cartService.clearCart();

    return { ok: true, order };
  },
};
