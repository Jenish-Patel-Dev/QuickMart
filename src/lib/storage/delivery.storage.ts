import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { DeliveryPartner } from '@/types';

export const deliveryStorage = {
  getAll: (): DeliveryPartner[] => getAll<DeliveryPartner>(STORAGE_KEYS.DELIVERY_PARTNERS),
  saveAll: (partners: DeliveryPartner[]) => setItem(STORAGE_KEYS.DELIVERY_PARTNERS, partners),
  findById: (id: string): DeliveryPartner | undefined =>
    getAll<DeliveryPartner>(STORAGE_KEYS.DELIVERY_PARTNERS).find((p) => p.id === id),
  upsert: (partner: DeliveryPartner) => upsertById(STORAGE_KEYS.DELIVERY_PARTNERS, partner),
  update: (id: string, updater: (p: DeliveryPartner) => DeliveryPartner) =>
    updateById<DeliveryPartner>(STORAGE_KEYS.DELIVERY_PARTNERS, id, updater),
};
