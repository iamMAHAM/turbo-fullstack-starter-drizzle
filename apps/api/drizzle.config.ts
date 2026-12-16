import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	dialect: 'postgresql',
	schema: './src/db/schema/index.ts',
	out: './drizzle',
	dbCredentials: {
		// Not `process.env.DATABASE_URL!`: `drizzle-kit generate` needs no database,
		// so an unset variable must not throw here.
		url: process.env.DATABASE_URL ?? '',
	},
});
