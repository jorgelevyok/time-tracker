/**
 * Lógica del Health Check.
 * Comprueba que el proceso responde y que PostgreSQL acepta una consulta simple.
 */
import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/** Tiempo máximo de espera para SELECT 1, en milisegundos. */
export const HEALTH_DATABASE_TIMEOUT_MS = 3000;

export type HealthStatus = 'ok' | 'error';
export type ComponentStatus = 'up' | 'down';

export interface HealthCheckResult {
    status: HealthStatus;
    timestamp: string;
    uptime_seconds: number;
    duration_ms: number;
    backend: {
        status: ComponentStatus;
    };
    database: {
        status: ComponentStatus;
        response_time_ms: number | null;
    };
    diagnosis: string;
}

type DatabaseFailureReason = 'disconnected' | 'timeout' | 'query_error';

interface DatabaseCheckResult {
    status: ComponentStatus;
    response_time_ms: number | null;
    reason: DatabaseFailureReason | null;
}

/** Error interno cuando SELECT 1 supera el timeout configurado. */
class DatabaseHealthTimeoutError extends Error {
    constructor() {
        super('Database health check timed out');
        this.name = 'DatabaseHealthTimeoutError';
    }
}

@Injectable()
export class HealthService {
    private readonly logger = new Logger(HealthService.name);

    constructor(
        @InjectDataSource('TIME_TRACKER')
        private readonly dataSource: DataSource,
    ) {}

    /** Ejecuta el Health Check y arma el diagnóstico sin exponer datos sensibles. */
    async check(): Promise<HealthCheckResult> {
        const startedAt = Date.now();
        const database = await this.checkDatabase();
        const healthy = database.status === 'up';

        if (!healthy) {
            this.logger.error(`Database health check failed: ${database.reason ?? 'unknown'}`);
        }

        return {
            status: healthy ? 'ok' : 'error',
            timestamp: new Date().toISOString(),
            uptime_seconds: process.uptime(),
            duration_ms: Date.now() - startedAt,
            backend: {
                status: 'up',
            },
            database: {
                status: database.status,
                response_time_ms: database.response_time_ms,
            },
            diagnosis: this.buildDiagnosis(database),
        };
    }

    /** Reutiliza el DataSource existente y mide el tiempo de SELECT 1. */
    private async checkDatabase(): Promise<DatabaseCheckResult> {
        if (!this.dataSource.isInitialized) {
            return {
                status: 'down',
                response_time_ms: null,
                reason: 'disconnected',
            };
        }

        const startedAt = Date.now();

        try {
            await this.withTimeout(this.dataSource.query('SELECT 1'), HEALTH_DATABASE_TIMEOUT_MS);
            return {
                status: 'up',
                response_time_ms: Date.now() - startedAt,
                reason: null,
            };
        } catch (error) {
            const timedOut = error instanceof DatabaseHealthTimeoutError;
            return {
                status: 'down',
                response_time_ms: Date.now() - startedAt,
                reason: timedOut ? 'timeout' : 'query_error',
            };
        }
    }

    /** Corta la espera si PostgreSQL no responde a tiempo. */
    private withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            const timeoutId = setTimeout(() => {
                reject(new DatabaseHealthTimeoutError());
            }, timeoutMs);

            promise.then(
                (value) => {
                    clearTimeout(timeoutId);
                    resolve(value);
                },
                (error: unknown) => {
                    clearTimeout(timeoutId);
                    reject(error);
                },
            );
        });
    }

    /** Describe el resultado en un mensaje seguro para clientes y monitores. */
    private buildDiagnosis(database: DatabaseCheckResult): string {
        if (database.status === 'up') {
            return 'El backend y PostgreSQL responden correctamente.';
        }

        if (database.reason === 'timeout') {
            return 'El backend responde, pero PostgreSQL no contestó a tiempo.';
        }

        if (database.reason === 'disconnected') {
            return 'El backend responde, pero la conexión con PostgreSQL no está inicializada.';
        }

        return 'El backend responde, pero PostgreSQL no está disponible o la consulta falló.';
    }
}
