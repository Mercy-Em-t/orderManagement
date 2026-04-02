import { prisma } from '@/lib/prisma';

export async function getOrders() {
  try {
    return await prisma.order.findMany({
      include: {
        shop: true,
        customer: true,
        logs: { orderBy: { timestamp: 'desc' } }
      },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Database connection failed for getOrders:", error);
    return [];
  }
}

export async function getShops() {
  try {
    return await prisma.shop.findMany({
      include: { products: true }
    });
  } catch (error) {
    console.error("Database connection failed for getShops:", error);
    return [];
  }
}

export async function getOrderById(id: string) {
  try {
    return await prisma.order.findUnique({
      where: { id },
      include: {
        shop: true,
        customer: true,
        logs: { orderBy: { timestamp: 'desc' } }
      }
    });
  } catch (error) {
    console.error(`Database connection failed for getOrderById (${id}):`, error);
    return null;
  }
}

export async function getOrderByReadableId(orderId: string) {
  try {
    return await prisma.order.findUnique({
      where: { orderId },
      include: {
        shop: true,
        customer: true,
        logs: { orderBy: { timestamp: 'desc' } }
      }
    });
  } catch (error) {
    console.error(`Database connection failed for getOrderByReadableId (${orderId}):`, error);
    return null;
  }
}
