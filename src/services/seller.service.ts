import {
  generateId,
  ordersStorage,
  paymentsStorage,
  sellersStorage,
  usersStorage,
} from '@/lib/storage';
import { notificationService } from './notification.service';
import type { Seller, SellerApprovalStatus, SellerPayout } from '@/types';

export const sellerService = {
  getAll(): Seller[] {
    return sellersStorage.getAll();
  },

  getById(id: string): Seller | undefined {
    return sellersStorage.findById(id);
  },

  submitKycDemo(
    sellerId: string,
    input: {
      storeName: string;
      businessType: string;
      gstDemoNumber: string;
      panDemoNumber: string;
      address: string;
      city: string;
      pincode: string;
    }
  ): Seller | null {
    const updated = sellersStorage.update(sellerId, (s) => ({
      ...s,
      ...input,
      kycStatus: 'SUBMITTED',
      updatedAt: new Date().toISOString(),
    }));
    if (updated) {
      notificationService.notify({
        recipientRole: 'ADMIN',
        title: 'Seller KYC Submitted',
        message: `${updated.storeName} submitted demo KYC for verification.`,
        type: 'APPROVAL',
        linkUrl: '/admin/sellers',
      });
    }
    return updated;
  },

  updateProfile(
    sellerId: string,
    patch: Partial<Pick<Seller, 'storeName' | 'ownerName' | 'phone' | 'address' | 'city' | 'pincode' | 'businessType'>>
  ): Seller | null {
    return sellersStorage.update(sellerId, (s) => ({
      ...s,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  },

  setApproval(
    sellerId: string,
    approvalStatus: SellerApprovalStatus,
    adminId: string,
    adminName: string
  ): Seller | null {
    const updated = sellersStorage.update(sellerId, (s) => ({
      ...s,
      approvalStatus,
      kycStatus: approvalStatus === 'APPROVED' ? 'VERIFIED' : s.kycStatus,
      storeActive: approvalStatus === 'APPROVED',
      updatedAt: new Date().toISOString(),
    }));
    if (updated) {
      usersStorage.update(updated.userId, (u) => ({
        ...u,
        status: approvalStatus === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
        updatedAt: new Date().toISOString(),
      }));
      notificationService.notify({
        recipientUserId: updated.userId,
        recipientRole: 'SELLER',
        title: `Store ${approvalStatus}`,
        message: `Your seller store "${updated.storeName}" is now ${approvalStatus}.`,
        type: 'APPROVAL',
        linkUrl: '/seller/dashboard',
      });
      notificationService.logAudit({
        actorId: adminId,
        actorName: adminName,
        actorRole: 'ADMIN',
        action: `SELLER_${approvalStatus}`,
        entityType: 'SELLER',
        entityId: sellerId,
        details: `${updated.storeName} set to ${approvalStatus}`,
      });
    }
    return updated;
  },

  updateCommissionRate(sellerId: string, rate: number, adminId: string, adminName: string): Seller | null {
    const safeRate = Math.max(0, Math.min(50, rate));
    const updated = sellersStorage.update(sellerId, (s) => ({
      ...s,
      commissionRate: safeRate,
      updatedAt: new Date().toISOString(),
    }));
    if (updated) {
      notificationService.logAudit({
        actorId: adminId,
        actorName: adminName,
        actorRole: 'ADMIN',
        action: 'UPDATE_COMMISSION_RATE',
        entityType: 'SELLER',
        entityId: sellerId,
        details: `${updated.storeName} commission updated to ${safeRate}%`,
      });
    }
    return updated;
  },

  getFinancialSummary(sellerId: string) {
    const seller = sellersStorage.findById(sellerId);
    const rate = seller?.commissionRate ?? 12;
    const orders = ordersStorage.getAll().filter((o) => o.sellerIds.includes(sellerId));
    const processedRefunds = paymentsStorage
      .getRefunds()
      .filter((r) => r.status === 'PROCESSED' || r.status === 'APPROVED');

    let grossSales = 0;
    let cancelledOrRefundedOrderValue = 0;
    let goodwillOrPartialDeductions = 0;

    for (const ord of orders) {
      const sellerLineTotal = ord.items
        .filter((i) => i.sellerId === sellerId)
        .reduce((s, i) => s + i.lineTotal, 0);
      const sellerFulfillment = ord.sellerFulfillments?.[sellerId];

      if (
        ord.status === 'CANCELLED' ||
        ord.status === 'REFUNDED' ||
        sellerFulfillment?.status === 'CANCELLED'
      ) {
        cancelledOrRefundedOrderValue += sellerLineTotal;
      } else {
        grossSales += sellerLineTotal;
        const orderRefunds = processedRefunds.filter((r) => r.orderId === ord.id);
        for (const ref of orderRefunds) {
          const shareRatio = ord.subtotal > 0 ? sellerLineTotal / ord.subtotal : 0;
          goodwillOrPartialDeductions += Math.round(ref.amount * shareRatio);
        }
      }
    }

    const commissionBase = Math.max(0, grossSales - goodwillOrPartialDeductions);
    const commissionAmount = Math.round((commissionBase * rate) / 100);
    const netEarnings = Math.max(0, commissionBase - commissionAmount);
    const refundDeductions = cancelledOrRefundedOrderValue + goodwillOrPartialDeductions;

    const payouts = sellersStorage.getPayouts().filter((p) => p.sellerId === sellerId);
    const paidPayout = payouts
      .filter((p) => p.status === 'PAID')
      .reduce((s, p) => s + p.netAmount, 0);
    const pendingPayout = payouts
      .filter((p) => p.status !== 'PAID')
      .reduce((s, p) => s + p.netAmount, 0);
    const availableForPayout = Math.max(0, netEarnings - paidPayout - pendingPayout);

    return {
      commissionRate: rate,
      grossSales,
      commissionAmount,
      refundDeductions,
      netEarnings,
      paidPayout,
      pendingPayout,
      availableForPayout,
      payouts,
    };
  },

  requestPayout(sellerId: string): { ok: boolean; payout?: SellerPayout; error?: string } {
    const summary = this.getFinancialSummary(sellerId);
    if (summary.availableForPayout < 100) {
      return { ok: false, error: 'Minimum available balance of ₹100 required to request a payout.' };
    }
    const now = new Date().toISOString();
    const payout: SellerPayout = {
      id: generateId('pout'),
      sellerId,
      grossAmount: summary.grossSales,
      commissionAmount: summary.commissionAmount,
      refundDeduction: summary.refundDeductions,
      netAmount: summary.availableForPayout,
      status: 'PENDING',
      referenceId: `NEFT-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      requestedAt: now,
    };
    sellersStorage.upsertPayout(payout);
    return { ok: true, payout };
  },
};
