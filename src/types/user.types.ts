export type UserRole =
  | 'BUYER'
  | 'SELLER'
  | 'ADMIN'
  | 'DELIVERY'
  | 'WAREHOUSE'
  | 'SUPPORT';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  avatar?: string;
  demoPassword: string;
  sellerId?: string;
  warehouseId?: string;
  deliveryPartnerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoSession {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
  sellerId?: string;
  warehouseId?: string;
  deliveryPartnerId?: string;
  loggedInAt: string;
}
