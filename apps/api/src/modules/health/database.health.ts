import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
	type HealthIndicatorResult,
	HealthIndicatorService,
} from '@nestjs/terminus';
import { sql } from 'drizzle-orm';
import type { Database } from '../../db/database.js';
import { I18nService } from '../../i18n/i18n.service.js';

@Injectable()
export class DatabaseHealthIndicator {
	private readonly logger = new Logger(DatabaseHealthIndicator.name);

	constructor(
		@InjectDrizzle() private readonly db: Database,
		private readonly healthIndicatorService: HealthIndicatorService,
		private readonly i18n: I18nService,
	) {}

	async isHealthy(key: string): Promise<HealthIndicatorResult> {
		const indicator = this.healthIndicatorService.check(key);
		const startedAt = performance.now();
		try {
			await this.db.execute(sql`SELECT 1`);
			return indicator.up({
				responseTime: Math.round(performance.now() - startedAt),
			});
		} catch (error) {
			this.logger.error(error);
			return indicator.down({
				message: this.i18n.t('api:healthcheck.databaseDown'),
			});
		}
	}
}
