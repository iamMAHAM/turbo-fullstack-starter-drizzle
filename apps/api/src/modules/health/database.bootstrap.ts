import {
	Injectable,
	Logger,
	type OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { sql } from 'drizzle-orm';
import type { Database } from '../../db/database.js';

/** Fails the boot when Postgres is unreachable, instead of at the first request. */
@Injectable()
export class DatabaseBootstrap implements OnApplicationBootstrap {
	private readonly logger = new Logger(DatabaseBootstrap.name);

	constructor(@InjectDrizzle() private readonly db: Database) {}

	async onApplicationBootstrap() {
		await this.db.execute(sql`SELECT 1`);
		this.logger.log('Connected to Postgres');
	}
}
