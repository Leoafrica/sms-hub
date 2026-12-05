import { db } from 'sdk';
import { eq, desc } from 'sdk/db';
import { walletTransactions } from '../schema.js';

export default async function (input, ctx) {
  const userId = Number(ctx?.initData?.user?.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Telegram authentication required');
  }

  const history = await db
    .select({
      amount: walletTransactions.amount,
      reason: walletTransactions.reason,
      createdAt: walletTransactions.createdAt
    })
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, userId))
    .orderBy(desc(walletTransactions.createdAt))
    .limit(50)
    .all();

  return history;
}
