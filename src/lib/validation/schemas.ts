import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(3, 'Password must be at least 3 characters'),
});

export const buyerRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(10, 'Enter a valid 10-digit phone number'),
  password: z.string().min(4, 'Demo password must be at least 4 characters'),
});

export const sellerRegisterSchema = buyerRegisterSchema.extend({
  storeName: z.string().trim().min(2, 'Store name is required'),
  businessType: z.string().trim().min(2, 'Business type is required'),
  city: z.string().trim().min(2, 'City is required'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
});

export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']),
  recipientName: z.string().trim().min(2, 'Recipient name is required'),
  phone: z.string().trim().min(10, 'Valid phone number is required'),
  line1: z.string().trim().min(5, 'House/Flat & Street address is required'),
  line2: z.string().trim().optional(),
  landmark: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  isDefault: z.boolean().default(false),
});

export const productSchema = z.object({
  name: z.string().trim().min(3, 'Product name must be at least 3 characters'),
  sku: z.string().trim().min(3, 'SKU is required'),
  brand: z.string().trim().min(2, 'Brand name is required'),
  categoryId: z.string().min(1, 'Category is required'),
  unit: z.string().trim().min(1, 'Unit/weight is required (e.g. 500 g, 1 L)'),
  mrp: z.coerce.number().positive('MRP must be greater than 0'),
  sellingPrice: z.coerce.number().positive('Selling price must be greater than 0'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  imageUrl: z.string().trim().optional(),
}).refine((d) => d.sellingPrice <= d.mrp, {
  message: 'Selling price cannot exceed MRP',
  path: ['sellingPrice'],
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, 'Code must be at least 3 characters').toUpperCase(),
  description: z.string().trim().min(5, 'Description is required'),
  discountType: z.enum(['PERCENTAGE', 'FLAT']),
  discountValue: z.coerce.number().positive('Discount value must be positive'),
  minOrderAmount: z.coerce.number().min(0, 'Min order cannot be negative'),
  maxDiscountAmount: z.coerce.number().positive('Max discount must be positive'),
  usageLimit: z.coerce.number().int().positive('Usage limit must be at least 1'),
  perCustomerLimit: z.coerce.number().int().positive('Per-customer limit must be at least 1'),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isActive: z.boolean().default(true),
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(5, 'Subject must be at least 5 characters'),
  category: z.enum(['DELIVERY_DELAY', 'MISSING_ITEM', 'REFUND', 'QUALITY', 'PAYMENT', 'OTHER']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  orderId: z.string().optional(),
  message: z.string().trim().min(10, 'Please describe the issue (min 10 chars)'),
});
