import { pgTable, snakeCase, text } from 'drizzle-orm/pg-core';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { amount, businessDate, timestamps } from './columns.js';

// `snakeCase.table` is the rc way to map unnamed camelCase keys to snake_case.
const sample = snakeCase.table('sample', {
	id: text().primaryKey(),
	valueDate: businessDate().notNull(),
	nominal: amount(undefined, 28, 8).notNull(),
	...timestamps,
});

describe('column conventions', () => {
	it('returns business dates as YYYY-MM-DD strings', () => {
		expectTypeOf<
			typeof sample.$inferSelect.valueDate
		>().toEqualTypeOf<string>();
		expect(sample.valueDate.getSQLType()).toBe('date');
	});
	it('returns amounts as decimal strings, never numbers', () => {
		expectTypeOf<typeof sample.$inferSelect.nominal>().toEqualTypeOf<string>();
	});
	it('returns timestamps as Date with time zone', () => {
		expectTypeOf<typeof sample.$inferSelect.createdAt>().toEqualTypeOf<Date>();
		expect(sample.createdAt.getSQLType()).toBe('timestamp with time zone');
		expect(sample.updatedAt.getSQLType()).toBe('timestamp with time zone');
	});
	it('maps column names to snake_case', () => {
		expect(sample.valueDate.name).toBe('value_date');
		expect(sample.createdAt.name).toBe('created_at');
		expect(sample.updatedAt.name).toBe('updated_at');
	});
	it('keeps timestamps snake_case even in a plain pgTable', () => {
		const plain = pgTable('plain', { ...timestamps });
		expect(plain.createdAt.name).toBe('created_at');
		expect(plain.updatedAt.name).toBe('updated_at');
	});
});
