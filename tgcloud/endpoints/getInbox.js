import { db } from 'sdk';
import { eq } from 'sdk/db';
import { assignedNumbers, walletTransactions } from '../schema.js';
import { zenex } from '../lib/zenex.js';

export default async function (input, ctx) {
  const number = String(input?.number || '').trim();
  const normalizedNumber = number.replace(/\D/g, '');
  const userId = Number(ctx?.initData?.user?.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Telegram authentication required');
  }

  if (!normalizedNumber) {
    throw new Error('Phone number is required');
  }

  const ownership = await db
    .select()
    .from(assignedNumbers)
    .where(eq(assignedNumbers.number, number))
    .get();

  if (!ownership || Number(ownership.userId) !== userId) {
    throw new Error('This number is not assigned to your account');
  }

  const result = await zenex('/v1/numsuccess/info');
  const messages = result.data?.otps || [];

  const ownMessages = messages.filter(item =>
    String(item.number || '').replace(/\D/g, '') === normalizedNumber
  );

  for (const message of ownMessages) {
    const otp = String(message.otp || '').trim();
    if (!otp) continue;

    const providerId = message.id || message.message_id || message.sms_id;
    const receivedAt = message.created_at || message.timestamp || message.date;

    // Avoid rewards when the provider gives no stable message identity.
    if (!providerId && !receivedAt) continue;

    const identity = providerId
      ? String(providerId)
      : `${receivedAt}:${otp}:${message.operator || ''}`;

    const eventKey = `otp:${normalizedNumber}:${identity}`;

    await db.insert(walletTransactions)
      .values({
        eventKey,
        userId,
        amount: 5,
        reason: 'OTP received',
        number: ownership.number
      })
      .onConflictDoNothing({ target: walletTransactions.eventKey })
      .returning()
      .run();
  }

  return ownMessages;
}
