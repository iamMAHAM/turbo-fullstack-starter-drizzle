import { drizzle } from 'drizzle-orm/node-postgres';
import { relations } from './relations.js';

export const createDatabase = (url: string) =>
	drizzle({ connection: url, relations });

export type Database = ReturnType<typeof createDatabase>;
