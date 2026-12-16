import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { DatabaseBootstrap } from './database.bootstrap.js';
import { DatabaseHealthIndicator } from './database.health.js';
import { HealthController } from './health.controller.js';

@Module({
	imports: [TerminusModule],
	controllers: [HealthController],
	providers: [DatabaseHealthIndicator, DatabaseBootstrap],
})
export class HealthModule {}
