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
  onHandQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  reorderThreshold: number;
  batchCode: string;
  expiryDate?: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'INITIAL_STOCK'
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'STOCK_RESERVED'
  | 'STOCK_RELEASED'
  | 'ORDER_FULFILLED'
  | 'RETURN_RESTOCK'
  | 'STOCK_ADJUSTMENT'
  | 'STOCK_TRANSFER_IN'
  | 'STOCK_TRANSFER_OUT'
  // Legacy aliases retained for backward compatibility with existing stored logs
  | 'INBOUND'
  | 'ADJUSTMENT'
  | 'RESERVE'
  | 'RELEASE'
  | 'DEDUCT'
  | 'TRANSFER_OUT'
  | 'TRANSFER_IN';

export interface StockMovement {
  id: string;
  inventoryId: string;
  productId: string;
  warehouseId: string;
  orderId?: string;
  operationKey?: string;
  type: StockMovementType;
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
