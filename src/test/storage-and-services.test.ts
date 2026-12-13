import { describe, expect, it } from 'vitest';
import { initializeDemoData, resetDemoData } from '@/lib/seed';
import { STORAGE_KEYS, getItem } from '@/lib/storage';
import {
  analyticsService,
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
  sellerService,
  supportService,
  warehouseService,
} from '@/services';

describe('QuickMart Unified Data Flow & Integrity Suite', () => {
  it('initializes demo data once, migrates safely, and backs up corrupted JSON', () => {
    initializeDemoData();
    const initialCatalog = productService.getBuyerCatalog();
    expect(initialCatalog.length).toBeGreaterThanOrEqual(40);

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

  it('enforces canonical product lifecycle, ownership, admin edit, and safe archival', () => {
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

    expect(productService.getBuyerCatalog().some((p) => p.id === created.id)).toBe(false);
    expect(productService.updateProduct(created.id, { sellingPrice: 199 }, 'sel_2').ok).toBe(false);
    expect(productService.deleteProduct(created.id, 'sel_2').ok).toBe(false);

    // Admin approves & edits canonical record
    productService.setApprovalStatus(created.id, 'APPROVED', 'usr_admin_1', 'Admin');
    productService.updateProduct(created.id, { sellingPrice: 215 }, undefined, {
      id: 'usr_admin_1',
      role: 'ADMIN',
    });

    const buyerItem = productService.getBuyerCatalog().find((p) => p.id === created.id);
    const sellerItem = productService.getBySeller('sel_1').find((p) => p.id === created.id);
    expect(buyerItem?.sellingPrice).toBe(215);
    expect(sellerItem?.sellingPrice).toBe(215);

    // Order references product -> deleteProduct archives instead of breaking order history
    authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
    cartService.addItem(created.id, 1);
    const orderRes = checkoutService.placeOrder({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      addressId: 'addr_1',
      paymentMethod: 'UPI_DEMO',
    });
    expect(orderRes.ok).toBe(true);

    const delRes = productService.deleteProduct(created.id, 'sel_1');
    expect(delRes.ok).toBe(true);
    expect(delRes.archived).toBe(true);
    expect(productService.getBuyerCatalog().some((p) => p.id === created.id)).toBe(false);
    expect(orderService.getById(orderRes.order!.id)?.items[0].productName).toBe(
      'Seller Draft Mango'
    );
  });

  it('TEST 4: maintains exact On-Hand - Reserved = Available stock and prevents double deduction', () => {
    initializeDemoData();
    const mango = productService.createProduct(
      {
        name: 'Stock Precision Guava',
        sku: 'QM-GUAVA-10',
        brand: 'FreshHarvest',
        categoryId: 'cat_fruits',
        unit: '500 g',
        mrp: 120,
        sellingPrice: 100,
        stock: 10,
        description: 'Precision stock accounting test item.',
      },
      'sel_1',
      true
    );

    const getRec = () => inventoryService.getAll().find((r) => r.productId === mango.id)!;
    expect(getRec().onHandQuantity).toBe(10);
    expect(getRec().reservedQuantity).toBe(0);
    expect(getRec().availableQuantity).toBe(10);

    // Buyer purchases 3 units -> reserved: 3, available: 7, onHand: 10
    authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
    expect(cartService.addItem(mango.id, 3).ok).toBe(true);
    const order = checkoutService.placeOrder({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      addressId: 'addr_1',
      paymentMethod: 'UPI_DEMO',
    }).order!;

    expect(getRec().onHandQuantity).toBe(10);
    expect(getRec().reservedQuantity).toBe(3);
    expect(getRec().availableQuantity).toBe(7);
    expect(productService.getById(mango.id)!.stock).toBe(7);

    // Commit fulfillment -> reserved clears to 0, onHand becomes 7, available stays 7
    orderService.updateSellerFulfillment(order.id, 'sel_1', 'READY', {
      id: 'usr_seller_1',
      role: 'SELLER',
      sellerId: 'sel_1',
    });
    warehouseService.completePicking(order.id, { id: 'usr_warehouse_1', role: 'WAREHOUSE' });
    warehouseService.completePackingAndReady(order.id, {
      id: 'usr_warehouse_1',
      role: 'WAREHOUSE',
    });

    expect(getRec().onHandQuantity).toBe(7);
    expect(getRec().reservedQuantity).toBe(0);
    expect(getRec().availableQuantity).toBe(7);

    // Duplicate fulfillment call must NOT deduct twice
    inventoryService.commitOrderFulfillment(
      order.items,
      order.id,
      order.orderNumber,
      'usr_warehouse_1',
      'WAREHOUSE'
    );
    expect(getRec().onHandQuantity).toBe(7);
    expect(getRec().availableQuantity).toBe(7);

    // Cancel another order -> releases reservation back to available
    cartService.addItem(mango.id, 2);
    const cancelOrder = checkoutService.placeOrder({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      addressId: 'addr_1',
      paymentMethod: 'COD',
    }).order!;
    expect(getRec().availableQuantity).toBe(5);
    expect(getRec().reservedQuantity).toBe(2);

    orderService.transitionOrder(cancelOrder.id, 'CANCELLED', {
      id: 'usr_buyer_1',
      role: 'BUYER',
    });
    expect(getRec().availableQuantity).toBe(7);
    expect(getRec().reservedQuantity).toBe(0);
    expect(getRec().onHandQuantity).toBe(7);

    // Duplicate release call must NOT inflate stock
    inventoryService.releaseOrderReservation(
      cancelOrder.items,
      cancelOrder.id,
      cancelOrder.orderNumber,
      'usr_buyer_1',
      'BUYER'
    );
    expect(getRec().availableQuantity).toBe(7);
  });

  it('supports multi-seller parent orders with isolated seller fulfillment & consistent earnings', () => {
    initializeDemoData();
    authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
    cartService.addItem('prd_1', 1); // sel_1
    cartService.addItem('prd_5', 1); // sel_2

    const order = checkoutService.placeOrder({
      customerId: 'usr_buyer_1',
      customerName: 'Aarav Sharma',
      addressId: 'addr_1',
      paymentMethod: 'UPI_DEMO',
    }).order!;

    expect(order.sellerIds).toEqual(['sel_1', 'sel_2']);
    expect(order.sellerFulfillments?.sel_1.status).toBe('PENDING');
    expect(order.sellerFulfillments?.sel_2.status).toBe('PENDING');

    // sel_1 cannot update sel_2's fulfillment group
    expect(
      orderService.updateSellerFulfillment(order.id, 'sel_2', 'ACCEPTED', {
        id: 'usr_seller_1',
        role: 'SELLER',
        sellerId: 'sel_1',
      }).ok
    ).toBe(false);

    // sel_1 accepts -> parent stays CONFIRMED until sel_2 also accepts
    orderService.updateSellerFulfillment(order.id, 'sel_1', 'ACCEPTED', {
      id: 'usr_seller_1',
      role: 'SELLER',
      sellerId: 'sel_1',
    });
    expect(orderService.getById(order.id)!.status).toBe('CONFIRMED');

    orderService.updateSellerFulfillment(order.id, 'sel_2', 'ACCEPTED', {
      id: 'usr_seller_2',
      role: 'SELLER',
      sellerId: 'sel_2',
    });
    expect(orderService.getById(order.id)!.status).toBe('ACCEPTED');

    // Seller metrics match financial summary
    const fin = sellerService.getFinancialSummary('sel_1');
    const metrics = analyticsService.getSellerMetrics('sel_1');
    expect(metrics.totalSales).toBe(fin.grossSales);
    expect(metrics.commission).toBe(fin.commissionAmount);
    expect(metrics.estimatedPayout).toBe(fin.netEarnings);
  });

  it('processes return refunds with optional restock and prevents duplicate refunds', () => {
    initializeDemoData();
    // Pre-existing refund ref_1 -> approve
    expect(paymentService.approveRefund('ref_1', 'usr_admin_1', 'Admin').ok).toBe(true);
    expect(orderService.getById('ord_6')!.paymentStatus).toBe('REFUNDED');
    // Duplicate refund creation on same order blocked
    expect(
      paymentService.createRefundRequest({
        orderId: 'ord_6',
        reason: 'Duplicate try',
        type: 'CANCELLATION',
      }).ok
    ).toBe(false);

    // Return + restock on delivered order ord_1
    const appleBefore = productService.getById('prd_1')!.stock;
    expect(
      orderService.requestReturnOrReplacement('ord_1', 'usr_buyer_1', 'Bruised fruit', false).ok
    ).toBe(true);
    const retRefund = paymentService.getRefunds().find((r) => r.orderId === 'ord_1')!;
    expect(
      paymentService.approveRefund(retRefund.id, 'usr_admin_1', 'Admin', 'Restock verified', {
        restockReturnedItems: true,
      }).ok
    ).toBe(true);
    expect(productService.getById('prd_1')!.stock).toBe(appleBefore + 2);

    // Negative inventory & category safety checks
    const inv = inventoryService.getAll()[0];
    expect(
      inventoryService.adjustStock({
        inventoryId: inv.id,
        quantityDelta: -(inv.availableQuantity + 5),
        type: 'STOCK_ADJUSTMENT',
        reason: 'Invalid negative test',
        actorId: 'usr_warehouse_1',
        actorRole: 'WAREHOUSE',
      }).ok
    ).toBe(false);
    expect(categoryService.safeDelete('cat_fruits').ok).toBe(false);
    expect(couponService.validate('QUICK50', 400, 'usr_buyer_1').valid).toBe(true);
    expect(supportService.getAll().length).toBeGreaterThan(0);
    expect(deliveryService.getAll().length).toBeGreaterThan(0);
    expect(getItem(STORAGE_KEYS.COUPONS, []).data.length).toBeGreaterThan(0);
  });
});
