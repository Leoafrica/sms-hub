import { table, integer, text, sql } from 'sdk/db';

export const assignedNumbers = table('assigned_numbers', {
  number: text('number').primaryKey(),
  userId: integer('user_id').notNull(),
  range: text('range').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export const walletTransactions = table('wallet_transactions', {
  eventKey: text('event_key').primaryKey(),
  userId: integer('user_id').notNull(),
  amount: integer('amount').notNull(),
  reason: text('reason').notNull(),
  number: text('number'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});
