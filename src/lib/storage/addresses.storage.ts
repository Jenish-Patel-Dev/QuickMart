import { STORAGE_KEYS } from './storageKeys';
import { deleteById, getAll, getItem, setItem, updateById, upsertById } from './storageManager';
import type { Address, SelectedLocation } from '@/types';

export const addressesStorage = {
  getAll: (): Address[] => getAll<Address>(STORAGE_KEYS.ADDRESSES),
  saveAll: (addresses: Address[]) => setItem(STORAGE_KEYS.ADDRESSES, addresses),
  findByUserId: (userId: string): Address[] =>
    getAll<Address>(STORAGE_KEYS.ADDRESSES).filter((a) => a.userId === userId),
  upsert: (address: Address) => upsertById(STORAGE_KEYS.ADDRESSES, address),
  update: (id: string, updater: (a: Address) => Address) =>
    updateById<Address>(STORAGE_KEYS.ADDRESSES, id, updater),
  delete: (id: string) => deleteById<Address>(STORAGE_KEYS.ADDRESSES, id),
  getSelectedLocation: (): SelectedLocation | null =>
    getItem<SelectedLocation | null>(STORAGE_KEYS.SELECTED_LOCATION, null).data,
  setSelectedLocation: (loc: SelectedLocation | null) =>
    setItem(STORAGE_KEYS.SELECTED_LOCATION, loc),
};
