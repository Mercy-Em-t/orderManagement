import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

async function getContextSystemId() {
  try {
    const hostList = await headers();
    const host = hostList.get('host') || '';
    
    // Attempt to match the subdomain/host to a Tenant
    const system = await prisma.system.findFirst({
      where: { OR: [{ domain: host }, { active: true }] }
    });
    return system?.id;
  } catch (e) {
    // Fallback if headers aren't available (e.g., inside static build or sandbox)
    const system = await prisma.system.findFirst({ where: { active: true } });
    return system?.id;
  }
}

export async function getOrders() {
  try {
    const systemId = await getContextSystemId();
    if (!systemId) return [];

    return await prisma.order.findMany({
      where: { systemId },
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
    const systemId = await getContextSystemId();
    if (!systemId) return [];

    return await prisma.shop.findMany({
      where: { systemId },
      include: { products: true }
    });
  } catch (error) {
    console.error("Database connection failed for getShops:", error);
    return [];
  }
}

export async function getOrderById(id: string) {
  try {
    // Unique ID is globally unique, but scoping provides safety
    const systemId = await getContextSystemId();
    if (!systemId) return null;

    return await prisma.order.findUnique({
      where: { id, systemId },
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
    const systemId = await getContextSystemId();
    if (!systemId) return null;

    return await prisma.order.findUnique({
      where: { orderId, systemId },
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

export async function getAgentLogs() {
  try {
    const systemId = await getContextSystemId();
    if (!systemId) return [];

    return await prisma.statusLog.findMany({
      where: { 
        actor: 'agent',
        order: { systemId } // Ensure we only get logs for this Tenant
      },
      include: {
        order: {
          include: { customer: true }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: 20
    });
  } catch (error) {
    console.error("Database connection failed for getAgentLogs:", error);
    return [];
  }
}

export async function getWallet() {
  try {
    const systemId = await getContextSystemId();
    if (!systemId) return null;

    let wallet = await prisma.wallet.findUnique({
      where: { systemId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    });

    if (!wallet) {
      // Lazy init wallet for existing systems
      wallet = await prisma.wallet.create({
        data: { systemId, balance: 10 },
        include: { transactions: true }
      });
    }

    return wallet;
  } catch (error) {
    console.error("Database connection failed for getWallet:", error);
    return null;
  }
}

