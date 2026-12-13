import type { UserRole } from './user.types';

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
  pincodesServed: string[];
  managerUserId?: string;
  managerName: string;
  capacityUnits: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface InventoryRecord {
  id: string;
  productId: string;
  sellerId: string;
  warehouseId: string;
  availableQuantity: number;
  reservedQuantity: number;
  reorderThreshold: number;
  batchCode: string;
  expiryDate?: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  productId: string;
  warehouseId: string;
  type:
    | 'INBOUND'
    | 'ADJUSTMENT'
    | 'RESERVE'
    | 'RELEASE'
    | 'DEDUCT'
    | 'TRANSFER_OUT'
    | 'TRANSFER_IN';
  quantityDelta: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  actorId: string;
  actorRole: UserRole | 'SYSTEM';
  createdAt: string;
}

export interface StockTransfer {
  id: string;
  productId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  quantity: number;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  requestedBy: string;
  createdAt: string;
  completedAt?: string;
}
