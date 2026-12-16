import { resolve } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { relations } from './relations.js';

// Arbitrary constant shared by every migrator run ("migr" in ASCII).
const MIGRATION_LOCK_ID = 0x6d696772;

const url = process.env.DATABASE_URL;
if (!url) {
	console.error('DATABASE_URL is not set; cannot apply migrations.');
	process.exit(1);
}

// One dedicated connection: advisory locks are per session, so the lock, the
// migrations and the unlock must share a client. The lock serializes
// concurrent deploys (several containers starting together).
const client = new pg.Client({ connectionString: url });
let exitCode = 0;

try {
	await client.connect();
	await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_ID]);
	try {
		await migrate(drizzle({ client, relations }), {
			migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
		});
		console.log('Migrations applied.');
	} finally {
		await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_ID]);
	}
} catch (error) {
	console.error('Migration failed:', error);
	exitCode = 1;
} finally {
	await client.end().catch(() => undefined);
}

process.exit(exitCode);
