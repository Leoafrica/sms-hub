import { db } from 'sdk';
import { assignedNumbers } from '../schema.js';
import { zenex } from '../lib/zenex.js';

export default async function (input, ctx) {
  const range = String(input?.range || '');
  const userId = Number(ctx?.initData?.user?.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Telegram authentication required');
  }

  if (!/^[0-9A-Za-z]+$/.test(range)) {
    throw new Error('Invalid number range');
  }

  const result = await zenex('/v1/getnum', {
    method: 'POST',
    body: JSON.stringify({
      range,
      is_national: false,
      remove_plus: false
    })
  });

  if (result.meta?.status !== 'success') {
    throw new Error('Number unavailable');
  }

  const data = result.data;
  const number = String(data?.full_number || data?.number || '').trim();

  if (number) {
    await db.insert(assignedNumbers).values({
      number,
      userId,
      range
    }).run();
  }

  return data;
}
