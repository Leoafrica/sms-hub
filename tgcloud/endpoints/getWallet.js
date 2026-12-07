import { db } from 'sdk';
import { eq, sum } from 'sdk/db';
import { walletTransactions } from '../schema.js';

export default async function (input, ctx) {
  const userId = Number(ctx?.initData?.user?.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Telegram authentication required');
  }

  const result = await db
    .select({ balance: sum(walletTransactions.amount) })
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, userId))
    .get();

  return {
    balance: Number(result?.balance || 0),
    currency: 'NGN',
    exchange_rate: 1200
  };
}
