import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { PaymentTransaction, RefundRequest } from '@/types';

export const paymentsStorage = {
  getTransactions: (): PaymentTransaction[] =>
    getAll<PaymentTransaction>(STORAGE_KEYS.PAYMENTS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveTransactions: (txs: PaymentTransaction[]) => setItem(STORAGE_KEYS.PAYMENTS, txs),
  addTransaction: (tx: PaymentTransaction) => {
    const all = getAll<PaymentTransaction>(STORAGE_KEYS.PAYMENTS);
    return setItem(STORAGE_KEYS.PAYMENTS, [tx, ...all]);
  },
  getRefunds: (): RefundRequest[] =>
    getAll<RefundRequest>(STORAGE_KEYS.REFUNDS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveRefunds: (refunds: RefundRequest[]) => setItem(STORAGE_KEYS.REFUNDS, refunds),
  upsertRefund: (refund: RefundRequest) => upsertById(STORAGE_KEYS.REFUNDS, refund),
  updateRefund: (id: string, updater: (r: RefundRequest) => RefundRequest) =>
    updateById<RefundRequest>(STORAGE_KEYS.REFUNDS, id, updater),
};
