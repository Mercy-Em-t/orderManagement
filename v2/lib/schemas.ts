import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().uuid("Invalid Product ID"),
  name: z.string().min(1, "Item name is required"),
  price: z.number().positive("Price must be positive"),
  qty: z.number().int().positive("Quantity must be at least 1"),
  subtotal: z.number().positive()
});

export const createOrderSchema = z.object({
  customerName: z.string().min(2, "Customer name too short"),
  phone: z.string().min(10, "Invalid phone number"),
  shopId: z.string().uuid("Invalid Shop ID"),
  items: z.array(orderItemSchema).min(1, "Order must have at least one item"),
  deliveryType: z.enum(['pickup', 'delivery']),
  location: z.string().optional(),
  notes: z.string().optional()
});

export const updateStatusSchema = z.object({
  orderId: z.string().uuid(),
  newStatus: z.enum(['pending', 'accepted', 'preparing', 'ready', 'completed', 'rejected', 'cancelled']),
  actor: z.enum(['system', 'admin', 'shop', 'webhook']),
  notes: z.string().optional()
});

export const shopDecisionSchema = z.object({
  orderId: z.string().uuid(),
  decision: z.enum(['accepted', 'rejected', 'modified']),
  reason: z.string().optional()
});

export const apiKeySchema = z.object({
  name: z.string().min(2),
  role: z.enum(['admin', 'shop', 'external']),
  expiresAt: z.string().datetime().optional()
});

export type OrderItem = z.infer<typeof orderItemSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type ShopDecisionInput = z.infer<typeof shopDecisionSchema>;
