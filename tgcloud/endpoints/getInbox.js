import { db } from 'sdk';
import { eq } from 'sdk/db';
import { assignedNumbers, walletTransactions } from '../schema.js';
import { zenex } from '../lib/zenex.js';

const digits = value => String(value ?? '').replace(/\\D/g, '');

function messageNumber(item = {}) {
  return item.number || item.phone || item.full_number || item.msisdn ||
    item.recipient || item.mobile || item.to || '';
}

function messageOtp(item = {}) {
  const fields = ['otp', 'code', 'otp_code', 'otpCode', 'verification_code',
    'verificationCode', 'sms_code', 'smsCode', 'pin', 'pin_code',
    'passcode', 'code_value'];
  for (const field of fields) {
    const value = item[field];
    if (value !== undefined && value !== null && String(value).trim()) {
      const match = String(value).match(/\\d{4,8}/);
      if (match) return match[0];
    }
  }
  const body = [item.sms, item.message, item.text, item.body, item.content,
    item.sms_text, item.message_text, item.full_message]
    .filter(value => typeof value === 'string').join(' ');
  return body.match(/(?:^|\\D)(\\d{4,8})(?:\\D|$)/)?.[1] || '';
}

export default async function (input, ctx) {
  const number = String(input?.number || '').trim();
  const normalizedNumber = digits(number);
  const userId = Number(ctx?.initData?.user?.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('Telegram authentication required');
  if (!normalizedNumber) throw new Error('Phone number is required');

  const ownership = await db.select().from(assignedNumbers)
    .where(eq(assignedNumbers.number, number)).get();

  if (!ownership || Number(ownership.userId) !== userId) {
    throw new Error('This number is not assigned to your account');
  }

  const result = await zenex('/v1/numsuccess/info');
  const payload = result?.data;
  const messages = Array.isArray(payload) ? payload :
    Array.isArray(payload?.otps) ? payload.otps :
    Array.isArray(payload?.messages) ? payload.messages :
    Array.isArray(payload?.data) ? payload.data : [];

  const ownMessages = messages.filter(item =>
    digits(messageNumber(item)) === normalizedNumber
  );

  for (const message of ownMessages) {
    const otp = messageOtp(message);
    if (!otp) continue;
    const providerId = message.id || message.message_id || message.sms_id;
    const receivedAt = message.created_at || message.timestamp || message.date;
    if (!providerId && !receivedAt) continue;

    const identity = providerId ? String(providerId) :
      `${receivedAt}:${otp}:${message.operator || ''}`;
    const eventKey = `otp:${normalizedNumber}:${identity}`;

    await db.insert(walletTransactions).values({
      eventKey, userId, amount: 7, reason: 'OTP received', number: ownership.number
    }).onConflictDoNothing({ target: walletTransactions.eventKey }).returning().run();
  }

  return ownMessages;
}