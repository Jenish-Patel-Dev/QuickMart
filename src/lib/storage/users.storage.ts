import { STORAGE_KEYS } from './storageKeys';
import { getAll, getItem, setItem, updateById } from './storageManager';
import type { DemoSession, User } from '@/types';

export const usersStorage = {
  getAll: (): User[] => getAll<User>(STORAGE_KEYS.USERS),
  saveAll: (users: User[]) => setItem(STORAGE_KEYS.USERS, users),
  findById: (id: string): User | undefined =>
    getAll<User>(STORAGE_KEYS.USERS).find((u) => u.id === id),
  findByEmail: (email: string): User | undefined =>
    getAll<User>(STORAGE_KEYS.USERS).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    ),
  update: (id: string, updater: (u: User) => User) =>
    updateById<User>(STORAGE_KEYS.USERS, id, updater),
  getSession: (): DemoSession | null =>
    getItem<DemoSession | null>(STORAGE_KEYS.CURRENT_SESSION, null).data,
  setSession: (session: DemoSession | null) =>
    setItem(STORAGE_KEYS.CURRENT_SESSION, session),
};
