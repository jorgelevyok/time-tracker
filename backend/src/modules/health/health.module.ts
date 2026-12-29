/**
 * Módulo de Health Check.
 * Expone GET /health para comprobar el backend y la conexión con PostgreSQL.
 */
import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

@Module({
    controllers: [HealthController],
    providers: [HealthService],
})
export class HealthModule {}
