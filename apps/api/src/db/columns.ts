import { date, numeric, timestamp } from 'drizzle-orm/pg-core';

/** Calendar date without time, read and written as a `YYYY-MM-DD` string. */
export const businessDate = (name?: string) =>
	name ? date(name, { mode: 'string' }) : date({ mode: 'string' });

/**
 * Exact decimal, read and written as a string. Never use `mode: 'number'`:
 * floats lose precision on money.
 */
export const amount = (
	name: string | undefined,
	precision: number,
	scale: number,
) =>
	name ? numeric(name, { precision, scale }) : numeric({ precision, scale });

// Explicit names: in Drizzle rc, snake_case keys are a per-table opt-in
// (`snakeCase.table`), so the shared helper must not depend on it.
export const timestamps = {
	createdAt: timestamp('created_at', { withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true })
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date()),
};
