/**
 * Lógica del Health Check.
 * Usa Terminus y la conexión TypeORM existente para pinguear PostgreSQL.
 */
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { HealthCheckResult, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { DataSource } from 'typeorm';

/** Tiempo máximo de espera para el ping a PostgreSQL, en milisegundos. */
export const HEALTH_DATABASE_TIMEOUT_MS = 3000;

@Injectable()
export class HealthService {
    constructor(
        private readonly healthCheckService: HealthCheckService,
        private readonly typeOrmHealthIndicator: TypeOrmHealthIndicator,
        @InjectDataSource('TIME_TRACKER')
        private readonly dataSource: DataSource,
    ) {}

    /**
     * Comprueba que la API responde y que PostgreSQL ejecuta SELECT 1.
     * Si la base falla o supera el timeout, Terminus lanza un 503.
     */
    check(): Promise<HealthCheckResult> {
        return this.healthCheckService.check([
            () =>
                this.typeOrmHealthIndicator
                    .pingCheck('database', { connection: this.dataSource })
                    .withTimeout(HEALTH_DATABASE_TIMEOUT_MS),
        ]);
    }
}
