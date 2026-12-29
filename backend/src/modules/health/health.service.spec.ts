/**
 * Tests unitarios de HealthService.
 * Cubren base operativa, desconexión, error de consulta y timeout.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataSource } from 'typeorm';
import { HEALTH_DATABASE_TIMEOUT_MS, HealthService } from './health.service.js';

interface DataSourceMock {
    isInitialized: boolean;
    query: ReturnType<typeof vi.fn>;
}

/** Crea el servicio con un DataSource simulado. */
function createService(overrides: Partial<DataSourceMock> = {}) {
    const dataSource: DataSourceMock = {
        isInitialized: true,
        query: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
        ...overrides,
    };

    const service = new HealthService(dataSource as unknown as DataSource);
    return { service, dataSource };
}

describe('HealthService', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('reports ok when the backend and PostgreSQL respond', async () => {
        const { service, dataSource } = createService();

        const result = await service.check();

        expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
        expect(result.status).toBe('ok');
        expect(result.backend.status).toBe('up');
        expect(result.database.status).toBe('up');
        expect(result.database.response_time_ms).toEqual(expect.any(Number));
        expect(result.duration_ms).toEqual(expect.any(Number));
        expect(result.uptime_seconds).toEqual(expect.any(Number));
        expect(result.timestamp).toEqual(expect.any(String));
        expect(result.diagnosis).toContain('PostgreSQL');
        expect(JSON.stringify(result)).not.toMatch(/password|secret|stack|TIME_TRACKER_DATABASE/i);
    });

    it('reports error when the database connection is not initialized', async () => {
        const { service, dataSource } = createService({ isInitialized: false });

        const result = await service.check();

        expect(dataSource.query).not.toHaveBeenCalled();
        expect(result.status).toBe('error');
        expect(result.backend.status).toBe('up');
        expect(result.database.status).toBe('down');
        expect(result.database.response_time_ms).toBeNull();
        expect(result.diagnosis).toContain('no está inicializada');
    });

    it('reports error when the database query fails', async () => {
        const { service } = createService({
            query: vi.fn().mockRejectedValue(new Error('connection refused')),
        });

        const result = await service.check();

        expect(result.status).toBe('error');
        expect(result.database.status).toBe('down');
        expect(result.diagnosis).toContain('no está disponible');
        expect(JSON.stringify(result)).not.toContain('connection refused');
    });

    it('reports error when the database query times out', async () => {
        vi.useFakeTimers();
        const { service } = createService({
            query: vi.fn().mockReturnValue(new Promise(() => undefined)),
        });

        const pending = service.check();
        await vi.advanceTimersByTimeAsync(HEALTH_DATABASE_TIMEOUT_MS);
        const result = await pending;

        expect(result.status).toBe('error');
        expect(result.database.status).toBe('down');
        expect(result.diagnosis).toContain('no contestó a tiempo');
    });
});
