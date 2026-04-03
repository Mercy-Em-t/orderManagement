'use server';

import { prisma } from '@/lib/prisma';
import { generateApiKey, hashApiKey } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getTenantDashboardStats() {
  try {
    const systems = await prisma.system.findMany({
      include: {
        _count: {
          select: { shops: true, orders: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const activeSystemsCount = systems.filter((s: any) => s.active).length;
    const totalOrdersProcessed = systems.reduce((acc: number, sys: any) => acc + sys._count.orders, 0);

    return {
      systems,
      activeSystemsCount,
      totalOrdersProcessed
    };
  } catch (err: any) {
    console.error("Super Admin Stats Error:", err);
    throw new Error("Failed to load Super Admin dashboard.");
  }
}

export async function provisionTenantSystem(data: { name: string, domain: string, shopCategory: string }) {
  try {
    // 1. Generate cryptographic identities
    const plaintextKey = generateApiKey();
    const hashedKey = await hashApiKey(plaintextKey);
    
    // 2. Transact the entire Tenant environment provisioning
    const newSystem = await prisma.$transaction(async (tx: any) => {
      // 2a. Create the Tenant System
      const system = await tx.system.create({
        data: {
          name: data.name,
          domain: data.domain.toLowerCase(),
          active: true,
        }
      });

      // 2b. Create default initial Shop for the tenant
      await tx.shop.create({
        data: {
          systemId: system.id,
          name: `${data.name} Main Shop`,
          category: data.shopCategory || 'General',
          contact: 'PENDING_SETUP'
        }
      });

      // 2c. Bind the API Key to the system
      await tx.apiKey.create({
        data: {
          systemId: system.id,
          key: hashedKey,
          name: `Master External API Key`,
          role: 'external',
          active: true
        }
      });

      return system;
    });

    revalidatePath('/super');

    // 3. Return the plaintext key strictly ONCE
    return {
      success: true,
      systemId: newSystem.id,
      domain: newSystem.domain,
      plaintextKey,
      message: `Successfully provisioned ${newSystem.name}`
    };

  } catch (error: any) {
    if (error.code === 'P2002') {
      return { success: false, error: 'Domain already registered.' };
    }
    console.error("Provisioning Error:", error);
    return { success: false, error: 'Failed to provision tenant system.' };
  }
}
