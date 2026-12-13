import { describe, expect, it } from 'vitest';
import { initializeDemoData, resetDemoData } from '@/lib/seed';
import { STORAGE_KEYS, getItem } from '@/lib/storage';
import {
  authService,
  cartService,
  categoryService,
  checkoutService,
  couponService,
  deliveryService,
  inventoryService,
  orderService,
  paymentService,
  productService,
  supportService,
  warehouseService,
} from '@/services';

describe('QuickMart LocalStorage & Cross-Portal Services', () => {
  it('initializes demo data once and handles corrupted JSON safely', () => {
    initializeDemoData();
    const initialCatalog = productService.getBuyerCatalog();
    expect(initialCatalog.length).toBeGreaterThanOrEqual(40);

    // Simulate user-created product and ensure second initializeDemoData does NOT overwrite it
    productService.createProduct(
      {
        name: 'Persistence Test Avocado',
        sku: 'QM-TEST-1',
        brand: 'TestBrand',
        categoryId: 'cat_fruits',
        unit: '2 pcs',
        mrp: 200,
        sellingPrice: 150,
        stock: 10,
        description: 'Testing persistence across initialization calls.',
      },
      'sel_1',
      true
    );
    initializeDemoData();
    expect(productService.getBuyerCatalog().some((p) => p.sku === 'QM-TEST-1')).toBe(true);

    // Corrupted JSON preserves backup and returns fallback
    window.localStorage.setItem('quickmart_corrupt_test', '{bad json');
    const res = getItem('quickmart_corrupt_test', []);
    expect(res.ok).toBe(false);
    expect(res.data).toEqual([]);
    expect(window.localStorage.getItem('quickmart_corrupted_backup_quickmart_corrupt_test')).toBe(
      '{bad json'
    );

    resetDemoData();
    expect(productService.getBuyerCatalog().some((p) => p.sku === 'QM-TEST-1')).toBe(false);
  });

  it('enforces seller product ownership and admin approval workflow', () => {
    initializeDemoData();
    const created = productService.createProduct(
      {
        name: 'Seller Draft Mango',
        sku: 'QM-MNG-99',
        brand: 'FreshHarvest',
        categoryId: 'cat_fruits',
        unit: '1 kg',
        mrp: 300,
        sellingPrice: 249,
        stock: 20,
        description: 'Delicious fresh mangoes pending admin approval.',
      },
      'sel_1',
      false
    );

    // Not visible in buyer catalog before approval
    expect(productService.getBuyerCatalog().some((p) => p.id === created.id)).toBe(false);

    // Another seller cannot modify or delete it
    const illegalEdit = productService.updateProduct(created.id, { sellingPrice: 199 }, 'sel_2');
    expect(illegalEdit.ok).toBe(false);
    const illegalDel = productService.deleteProduct(created.id, 'sel_2');
    expect(illegalDel.ok).toBe(false);

    // Admin approves -> becomes visible to Buyer
    productService.setApprovalStatus(created.id, 'APPROVED', 'usr_admin_1', 'Admin');
    expect(productService.getBuyerCatalog().some((p) => p.id === created.id)).toBe(true);
  });

  it('blocks negative inventory adjustments and category deletion with linked products', () => {
    initializeDemoData();
    const inv = inventoryService.getAll()[0];
    const failNeg = inventoryService.adjustStock({
      inventoryId: inv.id,
      quantityDelta: -(inv.availableQuantity + 5),
      type: 'ADJUSTMENT',
      reason: 'Invalid negative test',
      actorId: 'usr_warehouse_1',
      actorRole: 'WAREHOUSE',
    });
    expect(failNeg.ok).toBe(false);

    const catDel = categoryService.safeDelete('cat_fruits');
    expect(catDel.ok).toBe(false);
  });

  it('validates coupons and completes full multi-portal order lifecycle', () => {
    initializeDemoData();

    // Buyer login & cart
    const loginRes = authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
    expect(loginRes.ok).toBe(true);

    const apple = productService.getById('prd_1')!;
    const startStock = apple.stock;
    cartService.addItem(apple.id, 2);
    expect(cartService.applyCoupon('EXPIRED10', 'usr_buyer_1').ok).toBe(false);
    expect(cartService.applyCoupon('QUICK50', 'usr_buyer_1').ok).toBe(true);

    // Place order
    const orderRes = checkoutService.placeOrder({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      customerPhone: '+91 98765 43210',
      addressId: 'addr_1',
      paymentMethod: 'UPI_DEMO',
      couponCode: 'QUICK50',
    });
    expect(orderRes.ok).toBe(true);
    const order = orderRes.order!;
    expect(order.status).toBe('CONFIRMED');
    expect(cartService.getCart().items.length).toBe(0);
    expect(productService.getById('prd_1')!.stock).toBe(startStock - 2);

    // Invalid jump (CONFIRMED -> DELIVERED) must fail
    const badJump = orderService.transitionOrder(order.id, 'DELIVERED', {
      id: 'usr_delivery_1',
      role: 'DELIVERY',
    });
    expect(badJump.ok).toBe(false);

    // Seller accepts -> Warehouse picks/packs -> Delivery completes with OTP
    expect(
      orderService.transitionOrder(order.id, 'ACCEPTED', { id: 'usr_seller_1', role: 'SELLER' }).ok
    ).toBe(true);
    expect(
      warehouseService.startPicking(order.id, { id: 'usr_warehouse_1', role: 'WAREHOUSE' }).ok
    ).toBe(true);
    expect(
      warehouseService.completePicking(order.id, { id: 'usr_warehouse_1', role: 'WAREHOUSE' }).ok
    ).toBe(true);
    expect(
      warehouseService.completePackingAndReady(order.id, {
        id: 'usr_warehouse_1',
        role: 'WAREHOUSE',
      }).ok
    ).toBe(true);
    expect(deliveryService.acceptTask(order.id, 'del_1').ok).toBe(true);
    expect(deliveryService.confirmPickup(order.id, 'del_1').ok).toBe(true);
    expect(deliveryService.markOutForDelivery(order.id, 'del_1').ok).toBe(true);
    expect(deliveryService.completeDeliveryWithOtp(order.id, 'del_1', '0000').ok).toBe(false);
    expect(
      deliveryService.completeDeliveryWithOtp(order.id, 'del_1', order.deliveryOtpDemo).ok
    ).toBe(true);

    expect(orderService.getById(order.id)!.status).toBe('DELIVERED');
  });

  it('processes refunds and support tickets consistently', () => {
    initializeDemoData();
    const refRes = paymentService.approveRefund('ref_1', 'usr_admin_1', 'Admin');
    expect(refRes.ok).toBe(true);
    expect(orderService.getById('ord_6')!.paymentStatus).toBe('REFUNDED');

    const tkt = supportService.createTicket({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      orderId: 'ord_1',
      subject: 'Invoice copy request',
      category: 'OTHER',
      priority: 'LOW',
      initialMessage: 'Need PDF demo invoice please.',
      senderRole: 'SUPPORT',
      senderId: 'usr_support_1',
      senderName: 'Divya Iyer',
    });
    expect(supportService.getById(tkt.id)?.subject).toBe('Invoice copy request');
    expect(getItem(STORAGE_KEYS.COUPONS, []).data.length).toBeGreaterThan(0);
    expect(couponService.validate('QUICK50', 400, 'usr_buyer_1').valid).toBe(true);
  });
});
