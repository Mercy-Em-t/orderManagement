'use server';

import { WalletService } from '@/lib/wallet-service';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

async function getContextSystemId() {
  try {
    const hostList = await headers();
    const host = hostList.get('host') || '';
    const system = await prisma.system.findFirst({
      where: { OR: [{ domain: host }, { active: true }] }
    });
    return system?.id;
  } catch (e) {
    const system = await prisma.system.findFirst({ where: { active: true } });
    return system?.id;
  }
}

export async function borrowNow() {
  const systemId = await getContextSystemId();
  if (!systemId) throw new Error("Unauthorized: System not identified.");

  await WalletService.borrowTokens(systemId);
  revalidatePath('/admin');
}

export async function topupTokens(amount: number) {
  const systemId = await getContextSystemId();
  if (!systemId) throw new Error("Unauthorized: System not identified.");

  await WalletService.topupWallet(systemId, amount);
  revalidatePath('/admin');
}
