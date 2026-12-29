/**
 * Tests HTTP de HealthController.
 * Verifican códigos 200/503 y el acceso sin autenticación.
 */
import { INestApplication } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ClsModule } from 'nestjs-cls';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ResponseFormatInterceptor } from '../../interceptors/response.formatter.interceptor.js';
import { AuthGuard } from '../../guards/auth.guard.js';
import { TokensService } from '../../utils/tokens.service.js';
import { HealthController } from './health.controller.js';
import { HealthCheckResult, HealthService } from './health.service.js';

const healthyResult: HealthCheckResult = {
    status: 'ok',
    timestamp: '2026-12-29T18:00:00.000Z',
    uptime_seconds: 12.5,
    duration_ms: 4,
    backend: { status: 'up' },
    database: { status: 'up', response_time_ms: 3 },
    diagnosis: 'El backend y PostgreSQL responden correctamente.',
};

const unhealthyResult: HealthCheckResult = {
    status: 'error',
    timestamp: '2026-12-29T18:00:00.000Z',
    uptime_seconds: 12.5,
    duration_ms: 3001,
    backend: { status: 'up' },
    database: { status: 'down', response_time_ms: 3000 },
    diagnosis: 'El backend responde, pero PostgreSQL no contestó a tiempo.',
};

describe('HealthController', () => {
    let app: INestApplication;
    const healthService = {
        check: vi.fn(),
    };

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                ClsModule.forRoot({
                    global: true,
                    middleware: {
                        mount: true,
                    },
                }),
            ],
            controllers: [HealthController],
            providers: [
                { provide: HealthService, useValue: healthService },
                { provide: APP_GUARD, useClass: AuthGuard },
                { provide: TokensService, useValue: { decode: vi.fn() } },
            ],
        }).compile();

        app = moduleRef.createNestApplication();
        app.useGlobalInterceptors(new ResponseFormatInterceptor(app.get(Reflector)));
        await app.init();
    });

    beforeEach(() => {
        healthService.check.mockReset();
    });

    afterAll(async () => {
        await app.close();
    });

    it('returns 200 without authentication when the system is healthy', async () => {
        healthService.check.mockResolvedValue(healthyResult);

        const response = await request(app.getHttpServer()).get('/health');

        expect(response.status).toBe(200);
        expect(response.body).toEqual(healthyResult);
        expect(response.body).not.toHaveProperty('success');
    });

    it('returns 503 without authentication when the database is unavailable', async () => {
        healthService.check.mockResolvedValue(unhealthyResult);

        const response = await request(app.getHttpServer()).get('/health');

        expect(response.status).toBe(503);
        expect(response.body.status).toBe('error');
        expect(response.body.database.status).toBe('down');
        expect(response.body.diagnosis).toBe(unhealthyResult.diagnosis);
    });
});
