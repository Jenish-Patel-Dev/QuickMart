import {
  categoriesStorage,
  deliveryStorage,
  ordersStorage,
  paymentsStorage,
  productsStorage,
  sellersStorage,
  supportStorage,
  usersStorage,
  warehouseStorage,
} from '@/lib/storage';
import { formatDateShort } from '@/lib/utils/format';
import { inventoryService } from './inventory.service';
import { sellerService } from './seller.service';

export const analyticsService = {
  getAdminMetrics() {
    const orders = ordersStorage.getAll();
    const products = productsStorage.getAll().filter((p) => !p.isArchived);
    const sellers = sellersStorage.getAll();
    const users = usersStorage.getAll();
    const warehouses = warehouseStorage.getAll();
    const riders = deliveryStorage.getAll();
    const refunds = paymentsStorage.getRefunds();

    const validOrders = orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingOrders = orders.filter((o) =>
      [
        'PENDING',
        'CONFIRMED',
        'ACCEPTED',
        'PROCESSING',
        'PICKING',
        'PACKING',
        'READY_FOR_PICKUP',
        'ASSIGNED',
        'PICKED_UP',
        'OUT_FOR_DELIVERY',
      ].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'DELIVERED').length;
    const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED').length;

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers: users.filter((u) => u.role === 'BUYER').length,
      totalSellers: sellers.length,
      activeSellers: sellers.filter((s) => s.approvalStatus === 'APPROVED').length,
      pendingSellerApprovals: sellers.filter((s) => s.approvalStatus === 'PENDING').length,
      totalProducts: products.length,
      publishedProducts: products.filter((p) => p.approvalStatus === 'APPROVED' && p.isPublished).length,
      pendingProductApprovals: products.filter((p) => p.approvalStatus === 'PENDING_APPROVAL').length,
      totalWarehouses: warehouses.length,
      activeDeliveryPartners: riders.filter((r) => r.approvalStatus === 'APPROVED' && r.isAvailable).length,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      pendingRefunds: refunds.filter((r) => r.status === 'PENDING').length,
    };
  },

  getRevenueSeries(opts: { sellerId?: string; days?: number } = {}) {
    const cutoff =
      opts.days && opts.days > 0 ? Date.now() - opts.days * 86400_000 : 0;

    const orders = ordersStorage.getAll().filter((o) => {
      if (cutoff && new Date(o.createdAt).getTime() < cutoff) return false;
      if (opts.sellerId && !o.sellerIds.includes(opts.sellerId)) return false;
      return true;
    });

    const byDate = new Map<string, { date: string; revenue: number; orders: number }>();

    for (const o of orders) {
      const key = formatDateShort(o.createdAt);
      const prev = byDate.get(key) ?? { date: key, revenue: 0, orders: 0 };
      const isInvalid = o.status === 'CANCELLED' || o.status === 'REFUNDED';
      const rev = isInvalid
        ? 0
        : opts.sellerId
          ? o.items
              .filter((i) => i.sellerId === opts.sellerId)
              .reduce((s, i) => s + i.lineTotal, 0)
          : o.totalAmount;

      byDate.set(key, {
        date: key,
        revenue: prev.revenue + rev,
        orders: prev.orders + 1,
      });
    }

    return Array.from(byDate.values()).reverse();
  },

  getCategoryPerformance(opts: { sellerId?: string; days?: number } = {}) {
    const cutoff =
      opts.days && opts.days > 0 ? Date.now() - opts.days * 86400_000 : 0;

    const categories = new Map(categoriesStorage.getAll().map((c) => [c.id, c.name]));
    const products = new Map(productsStorage.getAll().map((p) => [p.id, p]));
    const orders = ordersStorage.getAll().filter((o) => {
      if (cutoff && new Date(o.createdAt).getTime() < cutoff) return false;
      return true;
    });
    const map = new Map<string, { category: string; sales: number; units: number }>();

    for (const o of orders) {
      if (o.status === 'CANCELLED' || o.status === 'REFUNDED') continue;
      for (const item of o.items) {
        if (opts.sellerId && item.sellerId !== opts.sellerId) continue;
        const prod = products.get(item.productId);
        const catName = (prod && categories.get(prod.categoryId)) ?? 'Other';
        const prev = map.get(catName) ?? { category: catName, sales: 0, units: 0 };
        map.set(catName, {
          category: catName,
          sales: prev.sales + item.lineTotal,
          units: prev.units + item.quantity,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.sales - a.sales);
  },

  getSellerMetrics(sellerId: string) {
    const orders = ordersStorage.getAll().filter((o) => o.sellerIds.includes(sellerId));
    const products = productsStorage.getAll().filter((p) => p.sellerId === sellerId && !p.isArchived);
    const fin = sellerService.getFinancialSummary(sellerId);

    let pendingOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;

    for (const o of orders) {
      const grp = o.sellerFulfillments?.[sellerId];
      if (o.status === 'CANCELLED' || o.status === 'REFUNDED' || grp?.status === 'CANCELLED') {
        cancelledOrders += 1;
      } else if (o.status === 'DELIVERED') {
        completedOrders += 1;
      } else {
        pendingOrders += 1;
      }
    }

    const lowStockProducts = products.filter((p) => p.stock <= 12);

    return {
      totalSales: fin.grossSales,
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      commission: fin.commissionAmount,
      estimatedPayout: fin.netEarnings,
      lowStockCount: lowStockProducts.length,
      productCount: products.length,
      pendingApprovalProducts: products.filter((p) => p.approvalStatus === 'PENDING_APPROVAL').length,
    };
  },

  getTopSellingProducts(sellerId?: string) {
    const orders = ordersStorage.getAll();
    const counts = new Map<string, { name: string; units: number; revenue: number }>();

    for (const o of orders) {
      if (o.status === 'CANCELLED' || o.status === 'REFUNDED') continue;
      for (const item of o.items) {
        if (sellerId && item.sellerId !== sellerId) continue;
        const prev = counts.get(item.productId) ?? { name: item.productName, units: 0, revenue: 0 };
        counts.set(item.productId, {
          name: item.productName,
          units: prev.units + item.quantity,
          revenue: prev.revenue + item.lineTotal,
        });
      }
    }

    return Array.from(counts.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  },

  getWarehouseMetrics(warehouseId?: string) {
    const orders = ordersStorage
      .getAll()
      .filter((o) => !warehouseId || o.warehouseId === warehouseId);
    const inventory = inventoryService
      .getAll()
      .filter((r) => !warehouseId || r.warehouseId === warehouseId);
    return {
      incomingOrders: orders.filter((o) => ['CONFIRMED', 'ACCEPTED', 'PROCESSING'].includes(o.status)).length,
      pickingQueue: orders.filter((o) => o.status === 'PICKING').length,
      packingQueue: orders.filter((o) => o.status === 'PACKING').length,
      readyDispatch: orders.filter((o) => o.status === 'READY_FOR_PICKUP').length,
      lowStockSkus: inventory.filter((r) => r.availableQuantity > 0 && r.availableQuantity <= r.reorderThreshold).length,
      outOfStockSkus: inventory.filter((r) => r.availableQuantity === 0).length,
      totalUnitsInStock: inventory.reduce((s, r) => s + r.availableQuantity, 0),
    };
  },

  getSupportMetrics() {
    const tickets = supportStorage.getAll();
    return {
      total: tickets.length,
      open: tickets.filter((t) => t.status === 'OPEN').length,
      inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
      escalated: tickets.filter((t) => t.status === 'ESCALATED').length,
      resolved: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
      urgent: tickets.filter((t) => t.priority === 'URGENT' || t.priority === 'HIGH').length,
    };
  },
};
