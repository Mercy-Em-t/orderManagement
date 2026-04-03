import { prisma } from './prisma';

/**
 * Wallet Service
 * Manages the token economy and micro-credit (Okoa) logic.
 */
export const WalletService = {
  
  /**
   * Fetch or Initialize a Wallet for a specific system
   */
  async getWallet(systemId: string) {
    let wallet = await prisma.wallet.findUnique({
      where: { systemId },
      include: { 
        transactions: { 
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!wallet) {
      // Create new wallet with initial free tokens
      wallet = await prisma.wallet.create({
        data: {
          systemId,
          balance: 10, // 10 free tokens for new systems
          creditLimit: 20
        },
        include: { transactions: true }
      });
    }

    return wallet;
  },

  /**
   * Deduct 1 token for an order. 
   * Throws Error if insufficient balance and no loan active.
   */
  async spendToken(systemId: string, orderId: string) {
    return await prisma.$transaction(async (tx: any) => {
      const wallet = await tx.wallet.findUnique({ where: { systemId } });
      if (!wallet) throw new Error("Wallet not found");

      // Logic: If balance is > 0, deduct from balance.
      if (wallet.balance > 0) {
        return await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: { decrement: 1 },
            transactions: {
              create: {
                type: 'USAGE',
                amount: 1,
                notes: `Processed Order ${orderId}`
              }
            }
          }
        });
      }

      // If balance is 0, check if they have an active LOAN (Okoa)
      if (wallet.hasActiveLoan) {
        // Double check credit limit
        if (wallet.outstandingLoan >= wallet.creditLimit) {
            throw new Error("CREDIT_LIMIT_EXCEEDED");
        }

        return await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            outstandingLoan: { increment: 1 },
            transactions: {
              create: {
                type: 'USAGE',
                amount: 1,
                notes: `Processed Order ${orderId} (ON CREDIT)`
              }
            }
          }
        });
      }

      // If balance is 0 and no loan active -> Block
      throw new Error("INSUFFICIENT_TOKENS");
    });
  },

  /**
   * Activate Okoa/Borrow mode for a system
   */
  async borrowTokens(systemId: string) {
    return await prisma.$transaction(async (tx: any) => {
      const wallet = await tx.wallet.findUnique({ where: { systemId } });
      if (!wallet) throw new Error("Wallet not found");
      
      if (wallet.hasActiveLoan) throw new Error("Loan already active");
      if (wallet.balance > 0) throw new Error("Cannot borrow while balance is positive");

      return await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          hasActiveLoan: true,
          // Apply service fee immediately when borrowing starts
          outstandingLoan: wallet.loanServiceFee,
          transactions: {
            create: {
              type: 'FEE',
              amount: wallet.loanServiceFee,
              notes: 'Okoa Service Fee applied'
            }
          }
        }
      });
    });
  },

  /**
   * Repayment logic during top-up
   */
  async topupWallet(systemId: string, amount: number) {
    return await prisma.$transaction(async (tx: any) => {
      const wallet = await tx.wallet.findUnique({ where: { systemId } });
      if (!wallet) throw new Error("Wallet not found");

      let remainingTopup = amount;
      let newOutstanding = wallet.outstandingLoan;
      let newBalance = wallet.balance;

      // 1. Repay outstanding loan first
      if (wallet.outstandingLoan > 0) {
        const repayment = Math.min(wallet.outstandingLoan, remainingTopup);
        remainingTopup -= repayment;
        newOutstanding -= repayment;
        
        await tx.tokenTransaction.create({
          data: {
            walletId: wallet.id,
            type: 'LOAN_REPAY',
            amount: repayment,
            notes: 'Automated Loan Recovery'
          }
        });
      }

      // 2. Clear loan flag if debt is gone
      const hasActiveLoan = newOutstanding > 0;

      // 3. Add remainder to balance
      newBalance += remainingTopup;
      if (remainingTopup > 0) {
          await tx.tokenTransaction.create({
            data: {
                walletId: wallet.id,
                type: 'TOPUP',
                amount: remainingTopup,
                notes: 'Token Purchase'
            }
          });
      }

      return await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: newBalance,
          outstandingLoan: newOutstanding,
          hasActiveLoan
        }
      });
    });
  }
};
