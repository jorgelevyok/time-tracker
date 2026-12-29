/**
 * Módulo de Health Check.
 * Expone GET /health con @nestjs/terminus y la conexión TypeORM existente.
 */
import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

@Module({
    imports: [TerminusModule],
    controllers: [HealthController],
    providers: [HealthService],
})
export class HealthModule {}
